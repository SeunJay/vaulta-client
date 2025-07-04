package core

import (
	"backend.app/src/common/constant"
	"backend.app/src/common/message"
	"backend.app/src/dtos"
	"context"
	"fmt"
	"github.com/Vaulta-Inc/go-internals/common/constants"
	"github.com/Vaulta-Inc/go-internals/common/helpers"
	"github.com/Vaulta-Inc/go-internals/integrations/banking"
	"github.com/Vaulta-Inc/go-internals/models"
	"github.com/Vaulta-Inc/go-internals/response"
	"github.com/google/uuid"
	"math/big"
	"strings"
)

// InitiateInstantFX initiates a new instant fx transfer
func (c *Core) InitiateInstantFX(ctx context.Context, data *dtos.InstantFXDto, user *models.User, source *models.AuditSource) *response.Response {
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

	// get instant FX entity
	instantFXEntity, err := c.getInstantFXEntity(ctx, data, user)
	if err != nil {
		c.log.Debug("get instant fx entity failed: %v", err)
		return response.ServerError(err)
	}

	fireblocksProviderReference := c.Config.FireblocksVaultaProviderReference

	// process transfer based on the source type
	switch {
	// TODO: add other transfer source and destination corridors here. We need to expressly define what we're processing
	case data.Source == constants.TransactionSourceAccount && data.Destination == constants.TransactionDestinationExternalWallet:
		// find asset details in supported assets, if not available, fail fast
		assetDetails, err := c.findSupportedAsset(ctx, data.ToCurrency.ToString(), data.ToNetwork.String())
		if err != nil {
			return response.BadRequest(err)
		}
		// since the source is from account, it means we're doing wallet-to-external[i.e: from vaulta's fireblocks wallet to business' external wallet]; hence passing vaulta's fireblocks provider reference here
		return c.processAccountSourceTransfer(ctx, data, rate, fireblocksProviderReference, instantFXEntity, assetDetails.LegacyId, user, source)
	case data.Source == constants.TransactionSourceCryptoWallet && data.Destination == constants.TransactionDestinationBeneficiary:
		// find asset details in supported assets, if not available, fail fast
		assetDetails, err := c.findSupportedAsset(ctx, data.FromCurrency.ToString(), data.FromNetwork.String())
		if err != nil {
			return response.BadRequest(err)
		}
		// since the source is from crypto-wallet, it means we're doing wallet to wallet[i.e: from business wallet to vaulta's fireblocks wallet]; we still need to passing vaulta's fireblocks provider reference here
		return c.processCryptoWalletSourceTransfer(ctx, data, rate, fireblocksProviderReference, instantFXEntity, assetDetails.LegacyId, user, source)
	default:
		return response.BadRequest(message.ErrInvalidInstantFXSource(data.Source.ToString()))
	}
}

// calculateTransferAmounts calculates all amounts and fees for the transfer
func (c *Core) calculateTransferAmounts(ctx context.Context, data *dtos.InstantFXDto, rate *models.SystemRate, fireblocksProviderReference string, instantFXEntity *dtos.InstantFXEntityDto, assetId string, transactionType constants.TransactionType) (*dtos.TransferCalculation, error) {
	// calculate equivalent amount in destination currency
	equivalentToAmount := calculateConversionAmount(rate, helpers.CreateNewBigFloat(data.FromAmount), data.FromCurrency, data.ToCurrency)

	equivalentToAmountFloat, _ := equivalentToAmount.Float64()
	var (
		feesResponse            *response.Response
		narration               string
		trxDestination          = data.Destination
		internalFee, networkFee *big.Float
		networkFeeConverted     = helpers.CreateNewBigFloat(0)
		fireblocksDestination   *models.FireblocksTransactionDestination
	)
	provider := getProviderForCurrency(data.FromCurrency)
	totalInternalFees, err := c.getTotalInternalTransactionFees(ctx, data.FromCurrency, data.FromAmount, provider, transactionType)
	if err != nil {
		return nil, err
	}

	switch {
	case data.Destination == constants.TransactionDestinationExternalWallet:
		isInternal, _ := c.IsInternalWalletAddress(ctx, *instantFXEntity.Destination.WalletAddress)
		network := *instantFXEntity.Destination.Network
		fireblocksDestination, _, err = c.determineExternalWalletFireblocksTransferDestination(ctx, isInternal, constants.Currency(instantFXEntity.Destination.Currency), constants.Network(network), *instantFXEntity.Destination.WalletAddress)
		if err != nil {
			return nil, err
		}

		// calculate fees on the fly
		feesResponse = c.getCryptoWalletToExternalWalletTransferFee(ctx, fireblocksProviderReference, totalInternalFees, assetId, equivalentToAmountFloat, *fireblocksDestination)
		if feesResponse.Error != nil {
			return nil, feesResponse.Error
		}
		fee, ok := feesResponse.Data.(dtos.CryptoTransactionFeeResponseDto)
		if !ok {
			c.log.Debug("failed to cast feesResponse.Data to *models.Fee")
			return nil, message.ErrSomethingWentWrong
		}

		// internal fees are already in NGN/expected currency
		internalFee = helpers.CreateNewBigFloat(fee.Fee)
		networkFee = helpers.CreateNewBigFloat(fee.NetworkFee)
		networkFeeConverted = calculateConversionAmount(rate, helpers.CreateNewBigFloat(fee.NetworkFee), data.ToCurrency, data.FromCurrency)

		narration = fmt.Sprintf("Instant Cross Border Payment to %s - %s", *instantFXEntity.Destination.NarrationSlug, data.Narration)
	case data.Source == constants.TransactionSourceCryptoWallet:
		feesResponse = c.getCryptoWalletToWalletTransferFee(ctx, *instantFXEntity.Source.ProviderReference, totalInternalFees, assetId, equivalentToAmountFloat, models.FireblocksTransactionDestination{
			Id:   fireblocksProviderReference,
			Type: models.PeerTypeVaultAccount,
		})
		if feesResponse.Error != nil {
			return nil, feesResponse.Error
		}
		fee, ok := feesResponse.Data.(dtos.CryptoTransactionFeeResponseDto)
		if !ok {
			c.log.Debug("failed to cast feesResponse.Data to *models.Fee")
			return nil, message.ErrSomethingWentWrong
		}
		internalFee = helpers.CreateNewBigFloat(fee.Fee)
		networkFee = helpers.CreateNewBigFloat(fee.NetworkFee)

		narration = fmt.Sprintf("Instant Cross Border Payment to %s - %s", *instantFXEntity.Destination.AccountName, data.Narration)
	default:
		return nil, message.ErrInvalidInstantFXDestination(data.Destination.ToString())
	}

	equivalentTotalFeeConverted := helpers.SumBigFloat(internalFee, networkFeeConverted)

	// amount to be deducted
	totalDeductibleAmount := models.BigFloat{Float: helpers.CreateNewBigFloat(data.FromAmount)}
	totalDeductibleAmount.Add(totalDeductibleAmount.Float, equivalentTotalFeeConverted)

	calc := &dtos.TransferCalculation{
		TotalEquivalentToAmount: models.BigFloat{Float: equivalentToAmount},
		AmountBigFloat:          models.BigFloat{Float: helpers.CreateNewBigFloat(data.FromAmount)},
		TotalDeductibleAmount:   totalDeductibleAmount,
		InternalFee:             internalFee,
		NetworkFee:              networkFee,
		TotalFeeConverted:       equivalentTotalFeeConverted,
		Narration:               narration,
		TrxDestination:          trxDestination,
		TransferDestination:     fireblocksDestination,
	}

	return calc, nil
}

func (c *Core) determineExternalWalletFireblocksTransferDestination(ctx context.Context, isInternal bool, token constants.Currency, network constants.Network, externalWalletAddress string) (destination *models.FireblocksTransactionDestination, destinationId *uuid.UUID, err error) {
	if !isInternal {
		// set destination
		destination = &models.FireblocksTransactionDestination{
			Type:           models.PeerTypeOneTimeAddress,
			OneTimeAddress: &models.TransactionOneTimeAddress{Address: externalWalletAddress},
		}
	} else {
		// calculate fees on the fly - the destination has been identified as internal
		// get destination crypto wallet by wallet address and token
		destCryptoWallet, err := c.repo.GetCryptoWallet(ctx, helpers.Map{"wallet_address": externalWalletAddress, "display_symbol": token.ToString(), "network": network.String()})
		if err != nil {
			return destination, nil, err
		}
		if destCryptoWallet.Status != constants.CryptoWalletStatusActive.String() {
			return destination, nil, message.ErrInactiveCryptoWallet
		}

		// set destination
		destinationId = &destCryptoWallet.Id
		destination = &models.FireblocksTransactionDestination{
			Id:   destCryptoWallet.ProviderReference,
			Type: models.PeerTypeVaultAccount,
		}
	}
	return destination, destinationId, nil
}

// processAccountSourceTransfer handles transfers from the account source
func (c *Core) processAccountSourceTransfer(ctx context.Context, data *dtos.InstantFXDto, rate *models.SystemRate, fireblocksProviderReference string, instantFXEntity *dtos.InstantFXEntityDto, assetId string, user *models.User, source *models.AuditSource) *response.Response {
	transactionType := constants.TransactionTypeDepositInstantFX
	if data.TransferFundingSourceType == constant.TransferFundingSourceTypeBalance {
		transactionType = constants.TransactionTypeBalanceInstantFX
	}

	// calculate transfer amounts and fees
	calc, err := c.calculateTransferAmounts(ctx, data, rate, fireblocksProviderReference, instantFXEntity, assetId, transactionType)
	if err != nil {
		c.log.Error("failed to calculateTransferAmounts: ", err)
		return response.ServerError(err)
	}

	// validate balances
	resp := c.validateAccountSourceBalances(ctx, data, fireblocksProviderReference, instantFXEntity, assetId, calc)
	if resp != nil && resp.Error != nil {
		return resp
	}

	// process based on the funding source type
	switch data.TransferFundingSourceType {
	case constant.TransferFundingSourceTypeDeposit:
		return c.processInstantFXViaDeposit(ctx, data, rate, instantFXEntity, calc, user, source, transactionType)
	case constant.TransferFundingSourceTypeBalance:
		return c.processAccountSourceTransferViaBalance(ctx, data, rate, fireblocksProviderReference, instantFXEntity, assetId, calc, user, source, transactionType)
	default:
		return response.BadRequest(message.ErrInvalidTransferFundingSource(data.TransferFundingSourceType.String()))
	}
}

// processCryptoWalletSourceTransfer handles transfers from the crypto wallet source
func (c *Core) processCryptoWalletSourceTransfer(ctx context.Context, data *dtos.InstantFXDto, rate *models.SystemRate, fireblocksProviderReference string, instantFXEntity *dtos.InstantFXEntityDto, assetId string, user *models.User, source *models.AuditSource) *response.Response {
	transactionType := constants.TransactionTypeDepositInstantFX
	if data.TransferFundingSourceType == constant.TransferFundingSourceTypeBalance {
		transactionType = constants.TransactionTypeBalanceInstantFX
	}
	// calculate transfer amounts and fees
	calc, err := c.calculateTransferAmounts(ctx, data, rate, fireblocksProviderReference, instantFXEntity, assetId, transactionType)
	if err != nil {
		c.log.Error("failed to calculateTransferAmounts: ", err)
		return response.ServerError(err)
	}

	// process based on the funding source type
	switch data.TransferFundingSourceType {
	case constant.TransferFundingSourceTypeDeposit:
		return c.processInstantFXViaDeposit(ctx, data, rate, instantFXEntity, calc, user, source, transactionType)
	case constant.TransferFundingSourceTypeBalance:
		// validate source balance
		resp := c.validateCryptoWalletSourceBalance(ctx, instantFXEntity, calc)
		if resp != nil && resp.Error != nil {
			c.log.Error("failed to validateCryptoWalletSourceBalance: ", resp.Error)
			return resp
		}

		// process crypto wallet transfer when balance funding is passed
		return c.processCryptoWalletSourceTransferViaBalance(ctx, data, rate, fireblocksProviderReference, instantFXEntity, assetId, calc, user, source, transactionType)
	default:
		return response.BadRequest(message.ErrInvalidTransferFundingSource(data.TransferFundingSourceType.String()))
	}
}

// validateAccountSourceBalances validates required balances for account source transfers
func (c *Core) validateAccountSourceBalances(ctx context.Context, data *dtos.InstantFXDto, fireblocksProviderReference string, instantFXEntity *dtos.InstantFXEntityDto, assetId string, calc *dtos.TransferCalculation) *response.Response {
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

	// always validate fireblocks balance for account source transfers
	return c.validateFireblocksBalance(ctx, fireblocksProviderReference, assetId, calc.TotalEquivalentToAmount)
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
func (c *Core) validateFireblocksBalance(ctx context.Context, fireblocksProviderReference, assetId string, amount models.BigFloat) *response.Response {
	vaultAssetBalance, err := c.fireblocksService.GetVaultAssetBalance(ctx, fireblocksProviderReference, assetId, uuid.NewString())
	if err != nil {
		return response.ServerError(err)
	}

	// convert to float64
	numericVaultAssetBalance := models.BigFloat{Float: helpers.GetBigFloatFromString(vaultAssetBalance.Available)}

	// let's ensure there is sufficient balance
	if numericVaultAssetBalance.Float.Cmp(amount.Float) == -1 {
		c.log.Debug("insufficient vault account asset balance ==> %s \t requested amount: %s", numericVaultAssetBalance.String(), amount.String())
		return response.ServerError(message.ErrSomethingWentWrong)
	}
	return nil
}

// processInstantFXViaDeposit handles deposit-based funding
func (c *Core) processInstantFXViaDeposit(ctx context.Context, data *dtos.InstantFXDto, rate *models.SystemRate, instantFXEntity *dtos.InstantFXEntityDto, calc *dtos.TransferCalculation, user *models.User, source *models.AuditSource, transactionType constants.TransactionType) *response.Response {
	txnType := constants.TransactionTypeDepositInstantFX
	externalTrxRef := helpers.GenerateTransactionReference(8, txnType.GetTag())

	transaction := c.createBaseTransaction(data, user.BusinessId, rate, instantFXEntity, calc, externalTrxRef, transactionType)
	transaction, err := c.repo.CreateTransaction(ctx, transaction)
	if err != nil {
		c.log.Error("failed to create transaction: ", err)
		return response.ServerError(err)
	}

	// add to audit log
	if err = c.logInstantFXTransactionCreated(ctx, user, data, transaction.Id, source); err != nil {
		c.log.Debug("error adding transaction to audit log: %v", err)
	}

	return response.Success(constants.InstantFXTransactionSuccessfullyCreated, transaction)
}

// processAccountSourceTransferViaBalance handles balance-based funding for the account source
func (c *Core) processAccountSourceTransferViaBalance(ctx context.Context, data *dtos.InstantFXDto, rate *models.SystemRate, fireblocksProviderReference string, instantFXEntity *dtos.InstantFXEntityDto, assetId string, calc *dtos.TransferCalculation, user *models.User, source *models.AuditSource, transactionType constants.TransactionType) *response.Response {
	txnType := constants.TransactionTypeBalanceInstantFX
	externalTrxRef := helpers.GenerateTransactionReference(8, txnType.GetTag())

	transaction := c.createBaseTransaction(data, user.BusinessId, rate, instantFXEntity, calc, externalTrxRef, transactionType)
	// execute Fireblocks transaction
	// since we're transferring from vaulta's fireblocks' account, we need to specify the providerReference
	if data.Source == constants.TransactionSourceAccount && data.Destination == constants.TransactionDestinationExternalWallet {
		instantFXEntity.Source.ProviderReference = &fireblocksProviderReference
	}
	transactionResponse, err := c.executeFireblocksTransaction(ctx, instantFXEntity, assetId, calc, externalTrxRef)
	if err != nil {
		c.log.Error("error executing fireblocks transaction: %v", err)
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
	transaction, err = c.repo.CreateTransactionWithProcessorData(ctx, transaction, processorData)
	if err != nil {
		c.log.Error("error adding transaction to audit log: %v", err)
		return response.ServerError(err)
	}

	// debit account balance to lien
	if _, err = c.DebitBalanceToLien(ctx, instantFXEntity.Source.Balance.Id, transaction, calc.TotalDeductibleAmount); err != nil {
		c.log.Error("error adding transaction to audit log: %v", err)
		return response.ServerError(err)
	}

	// add to audit log
	if err = c.logInstantFXTransactionCreated(ctx, user, data, instantFXEntity.Source.Id, source); err != nil {
		c.log.Debug("error adding transaction to audit log: %v", err)
	}

	return response.Success(constants.InstantFXTransactionSuccessfullyCreated, transaction)
}

// processCryptoWalletSourceTransferViaBalance handles balance-based funding for the crypto wallet source
func (c *Core) processCryptoWalletSourceTransferViaBalance(ctx context.Context, data *dtos.InstantFXDto, rate *models.SystemRate, fireblocksProviderReference string, instantFXEntity *dtos.InstantFXEntityDto, assetId string, calc *dtos.TransferCalculation, user *models.User, source *models.AuditSource, transactionType constants.TransactionType) *response.Response {
	txnType := constants.TransactionTypeBalanceInstantFX
	externalTrxRef := helpers.GenerateTransactionReference(8, txnType.GetTag())

	transaction := c.createBaseTransaction(data, user.BusinessId, rate, instantFXEntity, calc, externalTrxRef, transactionType)
	// execute Fireblocks transaction
	// since we're transferring from vaulta's fireblocks' account, we need to specify the providerReference
	if data.Source == constants.TransactionSourceCryptoWallet && data.Destination == constants.TransactionDestinationBeneficiary {
		instantFXEntity.Source.ProviderReference = &fireblocksProviderReference
	}
	transactionResponse, err := c.executeFireblocksTransaction(ctx, instantFXEntity, assetId, calc, externalTrxRef)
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
	transaction, err = c.repo.CreateTransactionWithProcessorData(ctx, transaction, processorData)
	if err != nil {
		return response.ServerError(err)
	}

	// debit source balance to lien -- crypto
	if _, err = c.DebitBalanceToLien(ctx, instantFXEntity.Source.Balance.Id, transaction, calc.TotalDeductibleAmount); err != nil {
		return response.ServerError(err)
	}

	// we also initiate sending to the beneficiary's account
	provider := constants.ProviderAnchor.String()
	beneficiaryProvider, err := c.repo.GetBeneficiaryProvider(ctx, helpers.Map{"beneficiary_id": instantFXEntity.Destination.Id, "provider": provider})
	if err != nil {
		return response.ServerError(err)
	}

	account := &models.AccountDetail{
		ProviderReference: c.Config.AnchorVaultaMasterAccount,
		AccountType:       string(banking.AnchorAccountTypeDepositAccount),
	}
	// let's temporarily invert the from amount and currency for this
	invertTransaction := transaction
	invertTransaction.FromCurrency = transaction.ToCurrency
	invertTransaction.FromAmount = transaction.ToAmount

	anchorData, err := c.banking.Anchor.BankTransfer(invertTransaction, account, beneficiaryProvider)
	if err != nil {
		return response.ServerError(err)
	}
	// store processor data
	processorData = &models.ProcessorData{
		Object:       "transaction",
		ObjectRef:    transaction.Id,
		Processor:    provider,
		ProcessorRef: anchorData.Id,
	}

	_, err = c.repo.CreateProcessorData(ctx, processorData)
	if err != nil {
		return response.ServerError(err)
	}

	// get gl account
	glAccount, err := c.repo.GetSingleGlAccount(ctx, helpers.Map{"currency": data.ToCurrency, "slug": fmt.Sprintf("%s-main", strings.ToLower(string(data.ToCurrency)))})
	if err != nil {
		return response.ServerError(err)
	}

	// debit source balance to lien - account
	if _, err = c.DebitBalanceToLien(ctx, glAccount.BalanceId, invertTransaction, calc.TotalEquivalentToAmount); err != nil {
		return response.ServerError(err)
	}

	// add to audit log
	if err = c.logInstantFXTransactionCreated(ctx, user, data, instantFXEntity.Source.Id, source); err != nil {
		c.log.Debug("error adding transaction to audit log: %v", err)
	}

	return response.Success(constants.InstantFXTransactionSuccessfullyCreated, transaction)
}

// createBaseTransaction creates the base transaction object
func (c *Core) createBaseTransaction(data *dtos.InstantFXDto, businessId uuid.UUID, rate *models.SystemRate, instantFXEntity *dtos.InstantFXEntityDto, calc *dtos.TransferCalculation, externalTrxRef string, transactionType constants.TransactionType) *models.Transaction {
	return &models.Transaction{
		Id:              uuid.New(),
		BusinessId:      businessId,
		SourceId:        instantFXEntity.Source.Id,
		Source:          instantFXEntity.Source.Source,
		Destination:     &calc.TrxDestination,
		DestinationId:   &instantFXEntity.Destination.Id,
		SystemRateId:    &rate.Id,
		Reference:       externalTrxRef,
		Channel:         constants.TransactionChannelApp.ToString(),
		Mode:            constants.TransactionModeDebit.ToString(),
		TransactionType: transactionType.ToString(),
		Status:          constants.TransactionStatusPending.ToString(),
		FromAmount:      calc.AmountBigFloat,
		FromCurrency:    instantFXEntity.Source.Currency,
		ToAmount:        calc.TotalEquivalentToAmount,
		ToCurrency:      instantFXEntity.Destination.Currency,
		ToNetwork:       instantFXEntity.Destination.Network,
		Fee:             helpers.ConvertBigFloatToFloat64(calc.TotalFeeConverted),
		FeeBreakdown: models.FeeBreakdownData{Data: []models.FeeBreakdown{
			{
				Provider: constants.ProviderFireblocks,
				Fee:      helpers.ConvertBigFloatToFloat64(calc.NetworkFee),
			},
			{
				Provider: constants.ProviderVaulta,
				Fee:      helpers.ConvertBigFloatToFloat64(calc.InternalFee),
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
	var destination models.FireblocksTransactionDestination

	amountToBeSent := calc.TotalEquivalentToAmount

	switch instantFXEntity.Source.Source {
	case constants.TransactionSourceAccount:
		// transfer to external wallet
		destination = models.FireblocksTransactionDestination{
			Type:           models.PeerTypeOneTimeAddress,
			OneTimeAddress: &models.TransactionOneTimeAddress{Address: *instantFXEntity.Destination.WalletAddress},
		}
		if calc.TransferDestination != nil {
			destination = *calc.TransferDestination
		}
	case constants.TransactionSourceCryptoWallet:
		// wallet-to-wallet transfer to the vault account
		destination = models.FireblocksTransactionDestination{
			Type: models.PeerTypeVaultAccount,
			Id:   *instantFXEntity.Source.ProviderReference,
		}
		amountToBeSent = calc.AmountBigFloat
	default:
		return nil, message.ErrInvalidInstantFXSource(instantFXEntity.Source.Source.ToString())
	}

	return c.fireblocksService.TransferFundsFromVaultToVaultAccount(ctx, models.CreateVaultTransactionRequest{
		AssetID: assetId,
		Amount:  amountToBeSent.String(),
		Source: models.TransactionSource{
			Id:   *instantFXEntity.Source.ProviderReference,
			Type: models.PeerTypeVaultAccount,
		},
		Destination:  destination,
		Note:         calc.Narration,
		ExternalTxId: &externalTrxRef,
	}, uuid.NewString())
}
