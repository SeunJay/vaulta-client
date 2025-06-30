package core

import (
	"backend.app/src/common/constant"
	"backend.app/src/common/message"
	"backend.app/src/dtos"
	"context"
	"fmt"
	"github.com/Vaulta-Inc/go-internals/common/constants"
	"github.com/Vaulta-Inc/go-internals/common/helpers"
	"github.com/Vaulta-Inc/go-internals/models"
	"github.com/Vaulta-Inc/go-internals/response"
	"github.com/google/uuid"
	"math/big"
	"strings"
)

// InitiateInstantFXUpdated initiates a new instant fx transfer
func (c *Core) InitiateInstantFXUpdated(ctx context.Context, data *dtos.InstantFXDto, user *models.User, source *models.AuditSource) *response.Response {
	// verify 2fa first
	verify2FAResult := c.Verify2FA(ctx, user, &dtos.Confirm2FADto{Code: data.TwoFACode}, source)
	if verify2FAResult.Error != nil {
		c.log.Debug("verify 2fa failed: %v", verify2FAResult.Error)
		return verify2FAResult
	}

	// check if business id exists on record
	sourceBusiness, err := c.repo.GetBusiness(ctx, helpers.Map{"id": user.BusinessId})
	if err != nil {
		return response.ServerError(err)
	}
	// confirm that source business has been activated
	if sourceBusiness.Status != constants.BusinessStatusActive.ToString() {
		return response.BadRequest(message.ErrBusinessNotActive)
	}

	// confirm we can post debit transactions to the initiating business
	if sourceBusiness.Status == constants.AccountStatusPND.ToString() {
		return response.BadRequest(message.ErrLockedForDebitTransactions)
	}

	// check that exchange rate has not expired. we will be using this to determine the lifespan of the new transaction
	filters := helpers.Map{"from_currency": data.FromCurrency, "to_currency": data.ToCurrency}
	/*// if exchange_rate was passed, use it
	if data.ExchangeRateId != nil && *data.ExchangeRateId != uuid.Nil {
		filters["id"] = *data.ExchangeRateId
	}*/
	rate, err := c.repo.GetLatestExchangeRate(ctx, filters)
	if err != nil {
		return response.ServerError(err)
	}

	//TODO: re-enable this when conversation on exchange rate lock is concluded
	// confirm that the exchange rate is still valid for the next 5 minutes - we're taking into account time to receive webhook notification
	//if rate.ExpiresAt == nil || (rate.ExpiresAt != nil && rate.ExpiresAt.Sub(time.Now().UTC()) < 5*time.Minute) {
	//	c.log.Debug("cannot use an exchange rate that will soon expire")
	//	return response.ServerError(message.ErrExchangeRateExpired)
	//}

	// validate transfer path
	err = validateTransferPath(data.FromCurrency, data.ToCurrency)
	if err != nil {
		return response.BadRequest(err)
	}

	// get instant FX entity
	instantFXEntity, err := c.getInstantFXEntity(ctx, data, user)
	if err != nil {
		c.log.Debug("get instant fx entity failed: %v", err)
		return response.ServerError(err)
	}

	// process transfer based on the source type
	switch {
	// TODO: add other transfer source and destination corridors here. We need to expressly define what we're processing
	case data.Source == constants.TransactionSourceAccount && data.Destination == constants.TransactionDestinationExternalWallet:
		fireblocksBusinessId := c.Config.FireblocksBusinessId
		fireblocksCryptoWallet, err := c.repo.GetCryptoWallet(ctx, helpers.Map{
			"business_id":    fireblocksBusinessId,
			"display_symbol": data.ToCurrency.ToString(),
			"network":        data.ToNetwork.String(),
		})
		if err != nil {
			c.log.Debug("get fireblocks business id failed: %v", err)
			return response.ServerError(err)
		}
		// since the source is from account, it means we're doing wallet-to-external[i.e: from vaulta's fireblocks wallet to business' external wallet]; hence getting fireblocks crypto wallet object as the source here
		return c.processAccountSourceTransfer(ctx, data, rate, instantFXEntity, fireblocksCryptoWallet, user, source)
	case data.Source == constants.TransactionSourceCryptoWallet && data.Destination == constants.TransactionDestinationBeneficiary:
		fireblocksBusinessId := c.Config.FireblocksBusinessId
		fireblocksCryptoWallet, err := c.repo.GetCryptoWallet(ctx, helpers.Map{
			"business_id":    fireblocksBusinessId,
			"display_symbol": data.FromCurrency.ToString(),
			"network":        data.FromNetwork.String(),
		})
		if err != nil {
			return response.ServerError(err)
		}
		// since the source is from crypto-wallet, it means we're doing wallet to wallet[i.e: from business wallet to vaulta's fireblocks wallet]; we still need to get fireblocks crypto wallet object here
		return c.processCryptoWalletSourceTransfer(ctx, data, rate, instantFXEntity, fireblocksCryptoWallet, user, source)
	default:
		return response.BadRequest(message.ErrInvalidInstantFXSource(data.Source.ToString()))
	}
}

// calculateTransferAmounts calculates all amounts and fees for the transfer
func (c *Core) calculateTransferAmounts(ctx context.Context, data *dtos.InstantFXDto, rate *models.SystemRate, instantFXEntity *dtos.InstantFXEntityDto, fireblocksCryptoWallet *models.CryptoWallet) (*dtos.TransferCalculation, error) {
	// calculate equivalent amount in destination currency
	equivalentToAmount, _, err := c.getToAmountFromRate(ctx, big.NewFloat(data.FromAmount), data.FromCurrency, data.ToCurrency)
	if err != nil {
		return nil, err
	}
	equivalentToAmountFloat, _ := equivalentToAmount.Float64()
	// TODO: fee computation for NGN is wrong
	// TODO: total deductible amount computation for crypto to account is wrong
	var (
		feesResponse   *response.Response
		narration      string
		trxDestination = constants.TransactionDestinationBeneficiary
	)
	switch data.Destination {
	case constants.TransactionDestinationExternalWallet:
		// calculate fees on the fly
		feesResponse = c.getCryptoWalletToExternalWalletTransferFee(ctx, fireblocksCryptoWallet.ProviderReference, data.ToCurrency, fireblocksCryptoWallet.AssetId, equivalentToAmountFloat, *instantFXEntity.Destination.WalletAddress)
		if feesResponse.Error != nil {
			return nil, feesResponse.Error
		}
		narration = fmt.Sprintf("Instant Cross Border Payment to %s - %s", *instantFXEntity.Destination.NarrationSlug, data.Narration)
		trxDestination = constants.TransactionDestinationExternalWallet
	default: //constants.TransactionDestinationBeneficiary:
		// calculate fees on the fly
		feesResponse = c.getCryptoWalletToWalletTransferFee(ctx, *instantFXEntity.Source.ProviderReference, data.FromCurrency, fireblocksCryptoWallet.AssetId, equivalentToAmountFloat, fireblocksCryptoWallet.ProviderReference)
		if feesResponse.Error != nil {
			return nil, feesResponse.Error
		}
		narration = fmt.Sprintf("Instant Cross Border Payment to %s - %s", *instantFXEntity.Destination.AccountName, data.Narration)
	}
	fee, ok := feesResponse.Data.(dtos.CryptoTransactionFeeResponseDto)
	if !ok {
		c.log.Debug("failed to cast feesResponse.Data to *models.Fee")
		return nil, message.ErrSomethingWentWrong
	}
	// get equivalent of fee.Fee and fee.NetworkFee
	feeConverted := calculateConversionAmount(rate, helpers.CreateNewBigFloat(fee.Fee), data.FromCurrency, data.ToCurrency)
	if feeConverted == nil {
		c.log.Debug("failed to convert amount:", "amount:", helpers.CreateNewBigFloat(fee.Fee).String(), "from_currency:", data.FromCurrency, "to_currency:", data.ToCurrency, "exchange_rate:", rate)
		return nil, message.ErrSomethingWentWrong
	}

	networkFeeConverted := calculateConversionAmount(rate, helpers.CreateNewBigFloat(fee.NetworkFee), data.FromCurrency, data.ToCurrency)
	if networkFeeConverted == nil {
		c.log.Debug("failed to convert amount:", "amount:", helpers.CreateNewBigFloat(fee.NetworkFee).String(), "from_currency:", data.FromCurrency, "to_currency:", data.ToCurrency, "exchange_rate:", rate)
		return nil, message.ErrSomethingWentWrong
	}
	equivalentTotalFeeConverted := helpers.SumBigFloat(feeConverted, networkFeeConverted)

	// amount to be deducted
	totalDeductibleAmount := models.BigFloat{Float: helpers.CreateNewBigFloat(data.FromAmount)}
	totalDeductibleAmount.Add(totalDeductibleAmount.Float, equivalentTotalFeeConverted)

	calc := &dtos.TransferCalculation{
		TotalEquivalentToAmount: models.BigFloat{Float: equivalentToAmount},
		AmountBigFloat:          models.BigFloat{Float: helpers.CreateNewBigFloat(data.FromAmount)},
		TotalDeductibleAmount:   totalDeductibleAmount,
		FeeConverted:            feeConverted,
		NetworkFeeConverted:     networkFeeConverted,
		TotalFeeConverted:       equivalentTotalFeeConverted,
		Narration:               narration,
		TrxDestination:          trxDestination,
	}

	return calc, nil
}

// processAccountSourceTransfer handles transfers from the account source
func (c *Core) processAccountSourceTransfer(ctx context.Context, data *dtos.InstantFXDto, rate *models.SystemRate, instantFXEntity *dtos.InstantFXEntityDto, fireblocksCryptoWallet *models.CryptoWallet, user *models.User, source *models.AuditSource) *response.Response {
	// calculate transfer amounts and fees
	calc, err := c.calculateTransferAmounts(ctx, data, rate, instantFXEntity, fireblocksCryptoWallet)
	if err != nil {
		c.log.Error("failed to calculateTransferAmounts: ", err)
		return response.ServerError(err)
	}

	// validate balances
	resp := c.validateAccountSourceBalances(ctx, data, instantFXEntity, fireblocksCryptoWallet, calc)
	if resp != nil && resp.Error != nil {
		return resp
	}

	// process based on the funding source type
	switch data.TransferFundingSourceType {
	case constant.TransferFundingSourceTypeDeposit:
		return c.processInstantFXDepositFunding(ctx, data, rate, instantFXEntity, calc, user, source)
	case constant.TransferFundingSourceTypeBalance:
		return c.processInstantFXBalanceFunding(ctx, data, rate, instantFXEntity, fireblocksCryptoWallet, calc, user, source)
	default:
		return response.BadRequest(message.ErrInvalidTransferFundingSource(data.TransferFundingSourceType.String()))
	}
}

// processCryptoWalletSourceTransfer handles transfers from the crypto wallet source
func (c *Core) processCryptoWalletSourceTransfer(ctx context.Context, data *dtos.InstantFXDto, rate *models.SystemRate, instantFXEntity *dtos.InstantFXEntityDto, fireblocksCryptoWallet *models.CryptoWallet, user *models.User, source *models.AuditSource) *response.Response {
	// calculate transfer amounts and fees
	calc, err := c.calculateTransferAmounts(ctx, data, rate, instantFXEntity, fireblocksCryptoWallet)
	if err != nil {
		c.log.Error("failed to calculateTransferAmounts: ", err)
		return response.ServerError(err)
	}

	// process based on the funding source type
	switch data.TransferFundingSourceType {
	case constant.TransferFundingSourceTypeDeposit:
		return c.processInstantFXDepositFunding(ctx, data, rate, instantFXEntity, calc, user, source)
	case constant.TransferFundingSourceTypeBalance:
		// validate source balance
		resp := c.validateCryptoWalletSourceBalance(ctx, instantFXEntity, calc)
		if resp != nil && resp.Error != nil {
			c.log.Error("failed to validateCryptoWalletSourceBalance: ", resp.Error)
			return resp
		}

		// process crypto wallet transfer when balance funding is passed
		return c.processInstantFXCryptoWalletBalanceFunding(ctx, data, rate, instantFXEntity, fireblocksCryptoWallet, calc, user, source)
	default:
		return response.BadRequest(message.ErrInvalidTransferFundingSource(data.TransferFundingSourceType.String()))
	}
}

// validateAccountSourceBalances validates required balances for account source transfers
func (c *Core) validateAccountSourceBalances(ctx context.Context, data *dtos.InstantFXDto, instantFXEntity *dtos.InstantFXEntityDto, fireblocksCryptoWallet *models.CryptoWallet, calc *dtos.TransferCalculation) *response.Response {
	// validate source balance if using balance funding
	if data.TransferFundingSourceType == constant.TransferFundingSourceTypeBalance {
		sourceBalance, err := c.findAndVerifyBalance(ctx, instantFXEntity.Source.Balance.Id, 10)
		if err != nil {
			c.log.Error("failed to find and verify balance: ", err)
			return response.ServerError(err)
		}

		if sourceBalance.AvailableBalance.Float.Cmp(calc.TotalDeductibleAmount.Float) == -1 {
			c.log.Debug("insufficient source balance: %s", sourceBalance.AvailableBalance.String())
			return response.BadRequest(message.ErrInsufficientBalance)
		}
	}

	// always validate Fireblocks balance for account source transfers
	return c.validateFireblocksBalance(ctx, fireblocksCryptoWallet, calc)
}

// validateCryptoWalletSourceBalance validates balance for crypto wallet source transfers
func (c *Core) validateCryptoWalletSourceBalance(ctx context.Context, instantFXEntity *dtos.InstantFXEntityDto, calc *dtos.TransferCalculation) *response.Response {
	sourceBalance, err := c.findAndVerifyBalance(ctx, instantFXEntity.Source.Balance.Id, 10)
	if err != nil {
		return response.ServerError(err)
	}

	if sourceBalance.AvailableBalance.Float.Cmp(calc.TotalDeductibleAmount.Float) == -1 {
		c.log.Debug("insufficient crypto wallet balance: %s", sourceBalance.AvailableBalance.String())
		return response.BadRequest(message.ErrInsufficientBalance)
	}

	return nil
}

// validateFireblocksBalance validates Fireblocks internal balance
func (c *Core) validateFireblocksBalance(ctx context.Context, fireblocksCryptoWallet *models.CryptoWallet, calc *dtos.TransferCalculation) *response.Response {
	fireblocksBalance, err := c.findAndVerifyBalance(ctx, fireblocksCryptoWallet.BalanceId, 10)
	if err != nil {
		c.log.Error("failed to find and verify fireblocks balance: ", err)
		return response.ServerError(err)
	}

	if fireblocksBalance.AvailableBalance.Float.Cmp(calc.TotalEquivalentToAmount.Float) == -1 {
		c.log.Debug("insufficient Fireblocks balance: %s", fireblocksBalance.AvailableBalance.String())
		return response.ServerError(message.ErrInsufficientBalance)
	}

	//TODO: also confirm that there is enough money on fireblocks' mainnet
	return nil
}

// processDepositFunding handles deposit-based funding
func (c *Core) processInstantFXDepositFunding(ctx context.Context, data *dtos.InstantFXDto, rate *models.SystemRate, instantFXEntity *dtos.InstantFXEntityDto, calc *dtos.TransferCalculation, user *models.User, source *models.AuditSource) *response.Response {
	externalTrxRef := helpers.GenerateUniqueReferenceId(16)

	transaction := c.createBaseTransaction(data, user.BusinessId, rate, instantFXEntity, calc, externalTrxRef)
	transaction, err := c.repo.CreateTransaction(ctx, transaction)
	if err != nil {
		c.log.Error("failed to create transaction: ", err)
		return response.ServerError(err)
	}

	// add to audit log
	if err = c.logFiatToCryptoTransactionCreated(ctx, user, data, transaction.Id, source); err != nil {
		c.log.Debug("error adding transaction to audit log: %v", err)
	}

	return response.Success(constants.FiatToCryptoTransactionSuccessfullyCreated, transaction)
}

// processInstantFXBalanceFunding handles balance-based funding for the account source
func (c *Core) processInstantFXBalanceFunding(ctx context.Context, data *dtos.InstantFXDto, rate *models.SystemRate, instantFXEntity *dtos.InstantFXEntityDto, fireblocksCryptoWallet *models.CryptoWallet, calc *dtos.TransferCalculation, user *models.User, source *models.AuditSource) *response.Response {
	externalTrxRef := helpers.GenerateUniqueReferenceId(16)

	transaction := c.createBaseTransaction(data, user.BusinessId, rate, instantFXEntity, calc, externalTrxRef)
	// execute Fireblocks transaction
	// since we're transferring from vaulta's fireblocks' account, we need to specify the providerReference
	if data.Source == constants.TransactionSourceAccount && data.Destination == constants.TransactionDestinationExternalWallet {
		instantFXEntity.Source.ProviderReference = &fireblocksCryptoWallet.ProviderReference
	}
	transactionResponse, err := c.executeFireblocksTransaction(ctx, instantFXEntity, fireblocksCryptoWallet.AssetId, calc, externalTrxRef)
	if err != nil {
		c.log.Error("error adding transaction to audit log: %v", err)
		return response.ServerError(err)
	}

	// create processor data
	processorData := &models.ProcessorData{
		Object:       "transaction",
		ObjectRef:    transaction.Id,
		Processor:    constants.ProviderFireblocks.String(),
		ProcessorRef: transactionResponse.Id,
	}

	// create transaction with processor data
	createdTransaction, err := c.repo.CreateTransactionWithProcessorData(ctx, transaction, processorData)
	if err != nil {
		c.log.Error("error adding transaction to audit log: %v", err)
		return response.ServerError(err)
	}

	// debit account balance to lien
	if _, err = c.DebitBalanceToLien(ctx, instantFXEntity.Source.Balance.Id, createdTransaction, calc.TotalDeductibleAmount); err != nil {
		c.log.Error("error adding transaction to audit log: %v", err)
		return response.ServerError(err)
	}
	// debit equivalent amount from fireblocks' internal balance to lien
	// when webhook is successful, also debit lien back to fireblocks' internal balance
	if _, err = c.DebitBalanceToLien(ctx, fireblocksCryptoWallet.Balance.Id, createdTransaction, calc.TotalEquivalentToAmount); err != nil {
		c.log.Error("error adding transaction to audit log: %v", err)
		return response.ServerError(err)
	}

	// add to audit log
	if err = c.logFiatToCryptoTransactionCreated(ctx, user, data, instantFXEntity.Source.Id, source); err != nil {
		c.log.Debug("error adding transaction to audit log: %v", err)
	}

	return response.Success(constants.FiatToCryptoTransactionSuccessfullyCreated, createdTransaction)
}

// processInstantFXCryptoWalletBalanceFunding handles balance-based funding for the crypto wallet source
func (c *Core) processInstantFXCryptoWalletBalanceFunding(ctx context.Context, data *dtos.InstantFXDto, rate *models.SystemRate, instantFXEntity *dtos.InstantFXEntityDto, fireblocksCryptoWallet *models.CryptoWallet, calc *dtos.TransferCalculation, user *models.User, source *models.AuditSource) *response.Response {
	externalTrxRef := helpers.GenerateUniqueReferenceId(16)

	transaction := c.createBaseTransaction(data, user.BusinessId, rate, instantFXEntity, calc, externalTrxRef)
	// execute Fireblocks transaction
	// since we're transferring from vaulta's fireblocks' account, we need to specify the providerReference
	if data.Source == constants.TransactionSourceCryptoWallet && data.Destination == constants.TransactionDestinationBeneficiary {
		instantFXEntity.Source.ProviderReference = &fireblocksCryptoWallet.ProviderReference
	}
	transactionResponse, err := c.executeFireblocksTransaction(ctx, instantFXEntity, fireblocksCryptoWallet.AssetId, calc, externalTrxRef)
	if err != nil {
		return response.ServerError(err)
	}

	// create processor data
	processorData := &models.ProcessorData{
		Object:       "transaction",
		ObjectRef:    transaction.Id,
		Processor:    constants.ProviderFireblocks.String(),
		ProcessorRef: transactionResponse.Id,
	}

	// create transaction with processor data
	createdTransaction, err := c.repo.CreateTransactionWithProcessorData(ctx, transaction, processorData)
	if err != nil {
		return response.ServerError(err)
	}

	// debit source balance to lien -- crypto
	if _, err = c.DebitBalanceToLien(ctx, instantFXEntity.Source.Balance.Id, createdTransaction, calc.TotalDeductibleAmount); err != nil {
		return response.ServerError(err)
	}

	// get gl account
	glAccount, err := c.repo.GetSingleGlAccount(ctx, helpers.Map{"currency": data.ToCurrency, "slug": fmt.Sprintf("%s-main", strings.ToLower(string(data.ToCurrency)))})
	if err != nil {
		return response.ServerError(err)
	}
	// debit source balance to lien - account
	if _, err = c.DebitBalanceToLien(ctx, glAccount.BalanceId, createdTransaction, calc.TotalEquivalentToAmount); err != nil {
		return response.ServerError(err)
	}

	// add to audit log
	if err = c.logFiatToCryptoTransactionCreated(ctx, user, data, instantFXEntity.Source.Id, source); err != nil {
		c.log.Debug("error adding transaction to audit log: %v", err)
	}

	return response.Success(constants.FiatToCryptoTransactionSuccessfullyCreated, createdTransaction)
}

// createBaseTransaction creates the base transaction object
func (c *Core) createBaseTransaction(data *dtos.InstantFXDto, businessId uuid.UUID, rate *models.SystemRate, instantFXEntity *dtos.InstantFXEntityDto, calc *dtos.TransferCalculation, externalTrxRef string) *models.Transaction {
	bigFloatFloat64 := func(amount *big.Float) float64 {
		result, _ := amount.Float64()
		return result
	}
	return &models.Transaction{
		BusinessId:          businessId,
		SourceId:            instantFXEntity.Source.Id,
		Source:              instantFXEntity.Source.Source,
		SourceProvider:      instantFXEntity.Source.Provider,
		Destination:         &calc.TrxDestination,
		DestinationProvider: instantFXEntity.Destination.Provider,
		DestinationId:       &instantFXEntity.Destination.Id,
		SystemRateId:        &rate.Id,
		Reference:           externalTrxRef,
		Channel:             constants.TransactionChannelApp.ToString(),
		Mode:                constants.TransactionModeDebit.ToString(),
		TransactionType:     constants.TransactionTypeDepositInstantFX.ToString(),
		Status:              constants.TransactionStatusPending.ToString(),
		FromAmount:          calc.AmountBigFloat,
		FromCurrency:        instantFXEntity.Source.Currency,
		ToAmount:            calc.TotalEquivalentToAmount,
		ToCurrency:          instantFXEntity.Destination.Currency,
		ToNetwork:           instantFXEntity.Destination.Network,
		Fee:                 bigFloatFloat64(calc.TotalFeeConverted),
		FeeBreakdown: models.FeeBreakdownData{Data: []models.FeeBreakdown{
			{
				Provider: constants.ProviderFireblocks,
				Fee:      bigFloatFloat64(calc.NetworkFeeConverted),
			},
			{
				Provider: constants.ProviderVaulta,
				Fee:      bigFloatFloat64(calc.FeeConverted),
			},
		}},
		FeeCurrency: data.FromCurrency.ToString(),
		Narration:   &calc.Narration,
		ExpiresAt:   rate.ExpiresAt,
		ToAddress:   instantFXEntity.Destination.WalletAddress,
	}
}

// executeFireblocksTransaction executes the Fireblocks transaction
func (c *Core) executeFireblocksTransaction(ctx context.Context, instantFXEntity *dtos.InstantFXEntityDto, assetId string, calc *dtos.TransferCalculation, externalTrxRef string) (*models.CreateVaultTransactionResponse, error) {
	var destination models.TransactionDestination

	switch instantFXEntity.Source.Source {
	case constants.TransactionSourceAccount:
		// transfer to external wallet
		destination = models.TransactionDestination{
			Type:           models.PeerTypeOneTimeAddress,
			OneTimeAddress: &models.TransactionOneTimeAddress{Address: *instantFXEntity.Destination.WalletAddress},
		}
	case constants.TransactionSourceCryptoWallet:
		// wallet-to-wallet transfer to the vault account
		destination = models.TransactionDestination{
			Type: models.PeerTypeVaultAccount,
			Id:   *instantFXEntity.Source.ProviderReference,
		}
	default:
		return nil, message.ErrInvalidInstantFXSource(instantFXEntity.Source.Source.ToString())
	}

	return c.fireblocksService.TransferFundsFromVaultToVaultAccount(ctx, models.CreateVaultTransactionRequest{
		AssetID: assetId,
		Amount:  calc.TotalEquivalentToAmount.String(),
		Source: models.TransactionSource{
			Id:   *instantFXEntity.Source.ProviderReference,
			Type: models.PeerTypeVaultAccount,
		},
		Destination:  destination,
		Note:         calc.Narration,
		ExternalTxId: &externalTrxRef,
	}, uuid.NewString())
}
