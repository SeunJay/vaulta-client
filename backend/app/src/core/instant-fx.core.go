package core

import (
	"context"
	"fmt"
	"math/big"

	"github.com/google/uuid"

	"backend.app/src/common/constant"
	"backend.app/src/common/message"
	"backend.app/src/dtos"
	"github.com/Vaulta-Inc/go-internals/common/constants"
	"github.com/Vaulta-Inc/go-internals/common/helpers"
	"github.com/Vaulta-Inc/go-internals/models"
	"github.com/Vaulta-Inc/go-internals/response"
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

	transactionType := constants.TransactionTypeDepositInstantFX
	if data.TransferFundingSourceType == constant.TransferFundingSourceTypeBalance {
		transactionType = constants.TransactionTypeBalanceInstantFX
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

	// process transfer based on the source type
	return c.processTransferByCorridor(ctx, data, rate, instantFXEntity, transactionType, sourceBusiness, user, source)
}

func (c *Core) processTransferByCorridor(ctx context.Context, data *dtos.InstantFXDto, rate *models.SystemRate, instantFXEntity *dtos.InstantFXEntityDto, transactionType constants.TransactionType, business *models.Business, user *models.User, source *models.AuditSource) *response.Response {
	instantFXEntity.FireblocksProviderReference = c.Config.FireblocksVaultaProviderReference

	var (
		assetDetails *models.AssetDetails
		err          error
	)

	switch {
	// TODO: add other transfer source and destination corridors here. We need to expressly define what we're processing
	//case data.Source == constants.TransactionSourceAccount && data.Destination == constants.TransactionDestinationExternalWallet:
	case instantFXEntity.Source.Source == constants.TransactionSourceAccount && instantFXEntity.Destination.Source == constants.TransactionDestinationExternalWallet:
		// find asset details in supported assets, if not available, fail fast
		assetDetails, err = c.findSupportedAsset(ctx, instantFXEntity.Destination.Currency, *instantFXEntity.Destination.Network)
		if err != nil {
			return response.BadRequest(err)
		}
		instantFXEntity.FireblocksAssetId = assetDetails.LegacyId
		// call processSourceTransfer: since the source is from account, it means we're doing wallet-to-external[i.e: from vaulta's fireblocks wallet to business' external wallet]; hence passing vaulta's fireblocks provider reference here
	//case data.Source == constants.TransactionSourceCryptoWallet && data.Destination == constants.TransactionDestinationBeneficiary:
	case instantFXEntity.Source.Source == constants.TransactionSourceCryptoWallet && instantFXEntity.Destination.Source == constants.TransactionDestinationBeneficiary:
		// find asset details in supported assets, if not available, fail fast
		assetDetails, err = c.findSupportedAsset(ctx, instantFXEntity.Source.Currency, *instantFXEntity.Source.Network)
		if err != nil {
			return response.BadRequest(err)
		}
		instantFXEntity.FireblocksAssetId = assetDetails.LegacyId
		// call processSourceTransfer: since the source is from crypto-wallet, it means we're doing wallet to wallet[i.e: from business wallet to vaulta's fireblocks wallet]; we still need to passing vaulta's fireblocks provider reference here
	default:
		return response.BadRequest(message.ErrInvalidInstantFXSource(instantFXEntity.Source.Source.ToString()))
	}

	return c.processSourceTransfer(ctx, data, rate, instantFXEntity, transactionType, business, user, source)
}

// processSourceTransfer handles transfers from the account source
func (c *Core) processSourceTransfer(ctx context.Context, data *dtos.InstantFXDto, rate *models.SystemRate, instantFXEntity *dtos.InstantFXEntityDto, transactionType constants.TransactionType, business *models.Business, user *models.User, source *models.AuditSource) *response.Response {
	// calculate transfer amounts and fees
	calc, err := c.calculateTransferAmounts(ctx, rate, instantFXEntity)
	if err != nil {
		c.log.Error("failed to calculateTransferAmounts: %v", err)
		return response.ServerError(err)
	}

	err = c.validateSourceBalances(ctx, data.TransferFundingSourceType, instantFXEntity, calc.TotalDeductibleAmount)
	if err != nil {
		c.log.Debug("validateSourceBalances failed: %v", err)
		return response.ServerError(err)
	}

	// process account source transfer through the approval flow
	transaction, err := c.buildBaseTransactionData(user.BusinessId, transactionType, rate, instantFXEntity, calc)
	if err != nil {
		c.log.Error("failed to buildBaseTransactionData: %v", err)
		return response.ServerError(err)
	}

	// create transaction
	transaction, err = c.repo.CreateTransaction(ctx, transaction)
	if err != nil {
		c.log.Error("error creating transaction: %v", err)
		return response.ServerError(err)
	}

	// if it is from balance, we debit balance to lien
	if transactionType == constants.TransactionTypeBalanceInstantFX {
		// debit account balance to lien
		if _, err = c.DebitBalanceToLien(ctx, instantFXEntity.Source.Balance.Id, transaction, calc.TotalDeductibleAmount); err != nil {
			c.log.Error("debit balance to lien error: %v", err)
			return response.ServerError(err)
		}
	}

	// add to audit log
	if err = c.logInstantFXTransactionCreated(ctx, user, data, transaction.Id, source); err != nil {
		c.log.Debug("error adding instant fx transaction to audit log: %v", err)
	}

	// send slack alert
	if err = c.sendInstantFXRequestedSlackAlert(ctx, user, business, transaction); err != nil {
		c.log.Debug("error sending slack alert for instant fx transaction request: %v", err)
	}

	return response.Success(constants.InstantFXTransactionSuccessfullyInitiated, transaction)
}

// validateSourceBalances validates required balances for account source transfers
func (c *Core) validateSourceBalances(ctx context.Context, transferFundingSourceType constant.TransferFundingSourceType, instantFXEntity *dtos.InstantFXEntityDto, amount models.BigFloat) error {
	// validate source balance if using balance funding
	if transferFundingSourceType != constant.TransferFundingSourceTypeBalance {
		return message.ErrInvalidTransferFundingSource(transferFundingSourceType.String())
	}

	sourceBalance, err := c.findAndVerifyBalance(ctx, instantFXEntity.Source.Balance.Id, 10)
	if err != nil {
		c.log.Error("failed to find and verify balance: ", err)
		return err
	}

	if sourceBalance.AvailableBalance.Float.Cmp(amount.Float) == -1 {
		c.log.Debug("insufficient source account balance ==> %s \t requested amount: %s", sourceBalance.AvailableBalance.String(), amount.String())
		return message.ErrInsufficientBalance
	}

	return nil
}

//// processAccountSourceTransferViaBalance handles balance-based funding source for instant fx
//func (c *Core) processAccountSourceTransferViaBalance(ctx context.Context, data *dtos.InstantFXDto, rate *models.SystemRate, providerId string, instantFXEntity *dtos.InstantFXEntityDto, assetId string, calc *dtos.TransferCalculation, provider constants.Provider, user *models.User, source *models.AuditSource) *response.Response {
//	transaction := c.buildBaseTransactionData(data, user.BusinessId, rate, instantFXEntity, calc)
//
//	// create transaction
//	transaction, err := c.repo.CreateTransaction(ctx, transaction)
//	if err != nil {
//		c.log.Error("error creating transaction: %v", err)
//		return response.ServerError(err)
//	}
//
//	// debit account balance to lien
//	if _, err = c.DebitBalanceToLien(ctx, instantFXEntity.Source.Balance.Id, transaction, calc.TotalDeductibleAmount); err != nil {
//		c.log.Error("debit balance to lien error: %v", err)
//		return response.ServerError(err)
//	}
//
//	var processorData *models.ProcessorData
//
//	// decide based on provider/currency type
//	switch provider {
//	case constants.ProviderFireblocks:
//		c.log.Debug("executing fireblocks.TransferFunds ...")
//		// execute fireblocks transaction,
//		transactionResponse, err := c.executeFireblocksTransaction(ctx, providerId, instantFXEntity, assetId, calc, transaction.Reference)
//		if err != nil {
//			c.log.Error("error executing fireblocks transaction: %v", err)
//			return response.ServerError(err)
//		}
//		// build processor data
//		processorData = &models.ProcessorData{
//			Object:       "transaction",
//			ObjectRef:    transaction.Id,
//			Processor:    constants.ProviderFireblocks.String(),
//			ProcessorRef: transactionResponse.Id,
//		}
//	case constants.ProviderAnchor:
//		c.log.Debug("executing Anchor.BankTransfer ...")
//		if instantFXEntity.Source.ProviderReference == nil {
//			return response.BadRequest(message.ErrSomethingWentWrong)
//		}
//		creditAccount := &models.AccountDetail{
//			ProviderReference: c.Config.AnchorVaultaMasterAccount,
//			AccountType:       string(banking.AnchorAccountTypeDepositAccount),
//		}
//
//		debitAccount := &models.AccountDetail{
//			ProviderReference: *instantFXEntity.Source.ProviderReference,
//			AccountType:       string(banking.AnchorAccountTypeDepositAccount),
//		}
//		// we also initiate sending to the beneficiary's account
//		anchorData, err := c.banking.Anchor.BookTransfer(transaction, transaction.FromAmount.Float, debitAccount, creditAccount)
//		if err != nil {
//			c.log.Debug("error executing Anchor.BankTransfer: %v", err)
//			return response.ServerError(err)
//		}
//		// build processor data
//		processorData = &models.ProcessorData{
//			Object:       "transaction",
//			ObjectRef:    transaction.Id,
//			Processor:    constants.ProviderAnchor.String(),
//			ProcessorRef: anchorData.Id,
//		}
//	default:
//		c.log.Error("provider not supported: ", provider)
//		return response.BadRequest(message.ErrSomethingWentWrong)
//	}
//	// create processor data
//	processorData, err = c.repo.CreateProcessorData(ctx, processorData)
//	if err != nil {
//		c.log.Error("error creating processor data: %v", err)
//		return response.ServerError(err)
//	}
//
//	// add to audit log
//	if err = c.logInstantFXTransactionCreated(ctx, user, data, transaction.Id, source); err != nil {
//		c.log.Debug("error adding instant fx transaction to audit log: %v", err)
//	}
//
//	return response.Success(constants.InstantFXTransactionSuccessfullyCreated, transaction)
//}

// buildBaseTransactionData builds the base transaction object
func (c *Core) buildBaseTransactionData(businessId uuid.UUID, transactionType constants.TransactionType, rate *models.SystemRate, instantFXEntity *dtos.InstantFXEntityDto, calc *dtos.TransferCalculation) (*models.Transaction, error) {
	externalTrxRef := helpers.GenerateTransactionReference(8, transactionType.GetTag())

	var cryptoFeeBreakDownCurrency, accountFeeBreakDownCurrency constants.Currency
	switch {
	case instantFXEntity.Source.Source == constants.TransactionSourceAccount && instantFXEntity.Destination.Source == constants.TransactionDestinationExternalWallet:
		cryptoFeeBreakDownCurrency = constants.Currency(instantFXEntity.Destination.Currency)
		accountFeeBreakDownCurrency = constants.Currency(instantFXEntity.Source.Currency)
	case instantFXEntity.Source.Source == constants.TransactionSourceCryptoWallet && instantFXEntity.Destination.Source == constants.TransactionDestinationBeneficiary:
		accountFeeBreakDownCurrency = constants.Currency(instantFXEntity.Destination.Currency)
		cryptoFeeBreakDownCurrency = constants.Currency(instantFXEntity.Source.Currency)
	default:
		return nil, message.ErrInvalidTransferFundingSource(instantFXEntity.Source.Source.ToString())
	}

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
		Status:          constants.TransactionStatusPendingApproval.ToString(),
		FromAmount:      calc.AmountBigFloat,
		FromCurrency:    instantFXEntity.Source.Currency,
		FromNetwork:     instantFXEntity.Source.Network,
		ToAmount:        calc.TotalEquivalentToAmount,
		ToCurrency:      instantFXEntity.Destination.Currency,
		ToNetwork:       instantFXEntity.Destination.Network,
		Fee:             helpers.ConvertBigFloatToFloat64(calc.TotalFeeConverted),
		FeeBreakdown: models.FeeBreakdownData{Data: []models.FeeBreakdown{
			{
				Provider: constants.ProviderFireblocks,
				Fee:      helpers.ConvertBigFloatToFloat64(calc.NetworkFee),
				Currency: cryptoFeeBreakDownCurrency,
			},
			{
				Provider: constants.ProviderVaulta,
				Fee:      helpers.ConvertBigFloatToFloat64(calc.InternalFee),
				Currency: accountFeeBreakDownCurrency,
			},
		}},
		FeeCurrency:               instantFXEntity.FromCurrency.ToString(),
		Narration:                 &calc.Narration,
		ToAccountType:             instantFXEntity.Destination.AccountType,
		ToAccountName:             instantFXEntity.Destination.AccountName,
		ToAccountNumber:           instantFXEntity.Destination.AccountNumber,
		ToBankName:                instantFXEntity.Destination.BankName,
		ToBankAddress:             instantFXEntity.Destination.BankAddress,
		ToCountryCode:             instantFXEntity.Destination.CountryCode,
		ToCountryAccountType:      instantFXEntity.Destination.CountryAccountType,
		ToCountryTransferCodeType: instantFXEntity.Destination.CountryTransferCodeType,
		ToCountryTransferCode:     instantFXEntity.Destination.CountryTransferCode,
		ToIntlTransferCodeType:    instantFXEntity.Destination.IntlTransferCodeType,
		ToIntlTransferCode:        instantFXEntity.Destination.IntlTransferCode,
		PaymentMethod:             instantFXEntity.Destination.PaymentMethod,
		RoutingNumber:             instantFXEntity.Destination.RoutingNumber,
		SwiftCode:                 instantFXEntity.Destination.SwiftCode,
		BankCode:                  instantFXEntity.Destination.BankCode,
		SortCode:                  instantFXEntity.Destination.SortCode,
		FromAccountType:           instantFXEntity.Source.AccountType,
		FromAccountName:           instantFXEntity.Source.AccountName,
		FromAccountNumber:         instantFXEntity.Source.AccountNumber,
		FromBankName:              instantFXEntity.Source.BankName,
		FromBankAddress:           instantFXEntity.Source.BankAddress,
		AgreedRate:                &rate.SystemRate,
		RateCurrency:              &rate.RateCurrency,
		ExpiresAt:                 rate.ExpiresAt,
		FromAddress:               instantFXEntity.Source.WalletAddress,
		ToAddress:                 instantFXEntity.Destination.WalletAddress,
	}, nil
}

//// processInstantFXViaDeposit handles deposit-based funding
//func (c *Core) processInstantFXViaDeposit(ctx context.Context, data *dtos.InstantFXDto, rate *models.SystemRate, instantFXEntity *dtos.InstantFXEntityDto, transactionType constants.TransactionType, calc *dtos.TransferCalculation, user *models.User, source *models.AuditSource) *response.Response {
//	transaction := c.buildBaseTransactionData(data, user.BusinessId, transactionType, rate, instantFXEntity, calc)
//
//	transaction, err := c.repo.CreateTransaction(ctx, transaction)
//	if err != nil {
//		c.log.Error("failed to create transaction: ", err)
//		return response.ServerError(err)
//	}
//
//	// add to audit log
//	if err = c.logInstantFXTransactionCreated(ctx, user, data, transaction.Id, source); err != nil {
//		c.log.Debug("error adding transaction to audit log: %v", err)
//	}
//
//	return response.Success(constants.InstantFXTransactionSuccessfullyCreated, transaction)
//}

// calculateTransferAmounts calculates all amounts and fees for the transfer
func (c *Core) calculateTransferAmounts(ctx context.Context, rate *models.SystemRate, instantFXEntity *dtos.InstantFXEntityDto) (*dtos.TransferCalculation, error) {
	// calculate equivalent amount in destination currency
	fromAmountBigFloat := instantFXEntity.FromAmount
	equivalentToAmount := calculateConversionAmountInstantFX(rate, fromAmountBigFloat, instantFXEntity.FromCurrency, instantFXEntity.ToCurrency)

	// get total fees from exchange rate - already converted to from currency though
	feeAmount := getTransactionFeesFromExchangeRate(ctx, fromAmountBigFloat, instantFXEntity.FromCurrency, *rate)
	feeAmountFloat, _ := feeAmount.Float64()

	equivalentToAmountFloat, _ := equivalentToAmount.Float64()
	var (
		feesResponse          *response.Response
		trxSource             = instantFXEntity.Source.Source
		trxDestination        = instantFXEntity.Destination.Source
		networkFee            *big.Float
		networkFeeConverted   = helpers.CreateNewBigFloat(0)
		fireblocksDestination *models.FireblocksTransactionDestination
		err                   error
	)

	switch {
	case trxDestination == constants.TransactionDestinationExternalWallet:
		isInternal, _ := c.IsInternalWalletAddress(ctx, *instantFXEntity.Destination.WalletAddress)
		network := *instantFXEntity.Destination.Network
		fireblocksDestination, _, err = c.determineExternalWalletFireblocksTransferDestination(ctx, isInternal, constants.Currency(instantFXEntity.Destination.Currency), constants.Network(network), *instantFXEntity.Destination.WalletAddress)
		if err != nil {
			return nil, err
		}

		// calculate fees on the fly
		feesResponse = c.getCryptoWalletToExternalWalletTransferFee(ctx, instantFXEntity.FireblocksProviderReference, feeAmountFloat, instantFXEntity.FireblocksAssetId, equivalentToAmountFloat, *fireblocksDestination)
		if feesResponse.Error != nil {
			return nil, feesResponse.Error
		}
		fee, ok := feesResponse.Data.(dtos.CryptoTransactionFeeResponseDto)
		if !ok {
			c.log.Debug("failed to cast feesResponse.Data to *models.Fee")
			return nil, message.ErrSomethingWentWrong
		}

		networkFee = helpers.CreateNewBigFloat(fee.NetworkFee)
		networkFeeConverted = calculateConversionAmountInstantFX(rate, helpers.CreateNewBigFloat(fee.NetworkFee), instantFXEntity.ToCurrency, instantFXEntity.FromCurrency)

		//narration = fmt.Sprintf("Disbursement to %s - %s", *instantFXEntity.Destination.NarrationSlug, data.Narration)
	case trxSource == constants.TransactionSourceCryptoWallet:
		feesResponse = c.getCryptoWalletToWalletTransferFee(ctx, *instantFXEntity.Source.ProviderReference, feeAmountFloat, instantFXEntity.FireblocksAssetId, equivalentToAmountFloat, models.FireblocksTransactionDestination{
			Id:   instantFXEntity.FireblocksProviderReference,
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
		// only need network fee
		networkFee = helpers.CreateNewBigFloat(fee.NetworkFee)
		networkFeeConverted = networkFee // no need to convert

		//narration = fmt.Sprintf("Disbursement to %s - %s", *instantFXEntity.Destination.AccountName, data.Narration)
	default:
		return nil, message.ErrInvalidInstantFXDestination(instantFXEntity.Destination.Source.ToString())
	}

	equivalentTotalFeeConverted := helpers.SumBigFloat(feeAmount, networkFeeConverted)

	// amount to be deducted
	totalDeductibleAmount := models.BigFloat{Float: helpers.SumBigFloat(fromAmountBigFloat, equivalentTotalFeeConverted)}

	calc := &dtos.TransferCalculation{
		TotalEquivalentToAmount:       models.BigFloat{Float: equivalentToAmount},
		AmountBigFloat:                models.BigFloat{Float: fromAmountBigFloat},
		TotalDeductibleAmount:         totalDeductibleAmount,
		InternalFee:                   feeAmount,
		NetworkFee:                    networkFee,
		TotalFeeConverted:             equivalentTotalFeeConverted,
		TotalFeeConvertedCurrency:     instantFXEntity.FromCurrency, // we've converted fees to source fees
		Narration:                     instantFXEntity.Narration,
		TrxDestination:                trxDestination,
		FireblocksTransferDestination: fireblocksDestination,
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

//// executeFireblocksTransaction executes the Fireblocks transaction
//func (c *Core) executeFireblocksTransaction(ctx context.Context, providerId string, instantFXEntity *dtos.InstantFXEntityDto, assetId string, calc *dtos.TransferCalculation, externalTrxRef string) (*models.CreateVaultTransactionResponse, error) {
//	// !!! TODO: review the numbers in this block
//	var destination models.FireblocksTransactionDestination
//
//	amountToBeSent := calc.TotalEquivalentToAmount
//
//	switch instantFXEntity.Source.Source {
//	// !!! TODO: we don't need this case.
//	//case constants.TransactionSourceAccount:
//	//	// transfer to external wallet
//	//	destination = models.FireblocksTransactionDestination{
//	//		Type:           models.PeerTypeOneTimeAddress,
//	//		OneTimeAddress: &models.TransactionOneTimeAddress{Address: *instantFXEntity.Destination.WalletAddress},
//	//	}
//	//	// to cater for internal wallets registered as external wallets
//	//	if calc.FireblocksTransferDestination != nil {
//	//		destination = *calc.FireblocksTransferDestination
//	//	}
//	case constants.TransactionSourceCryptoWallet:
//		// wallet-to-wallet transfer to the vault account
//		destination = models.FireblocksTransactionDestination{
//			Type: models.PeerTypeVaultAccount,
//			Id:   providerId,
//		}
//		amountToBeSent = calc.AmountBigFloat
//	default:
//		return nil, message.ErrInvalidInstantFXSource(instantFXEntity.Source.Source.ToString())
//	}
//
//	return c.fireblocksService.TransferFundsFromVaultToVaultAccount(ctx, models.CreateVaultTransactionRequest{
//		AssetID: assetId,
//		Amount:  amountToBeSent.String(),
//		Source: models.TransactionSource{
//			Id:   *instantFXEntity.Source.ProviderReference,
//			Type: models.PeerTypeVaultAccount,
//		},
//		Destination:  destination,
//		Note:         calc.Narration,
//		ExternalTxId: &externalTrxRef,
//	}, uuid.NewString())
//}

func (c *Core) getInstantFXEntity(ctx context.Context, data *dtos.InstantFXDto, user *models.User) (*dtos.InstantFXEntityDto, error) {
	var entityDto = dtos.InstantFXEntityDto{
		FromAmount:     helpers.CreateNewBigFloat(data.FromAmount),
		FromCurrency:   data.FromCurrency,
		ToCurrency:     data.ToCurrency,
		TrxDestination: data.Destination,
		Narration:      data.Narration,
	}
	switch data.Source {
	case constants.TransactionSourceAccount:
		// get source account details matching the fromCurrency
		account, err := c.repo.GetAccount(ctx, helpers.Map{"id": data.SourceId, "business_id": user.BusinessId, "currency": data.FromCurrency.ToString()})
		if err != nil {
			c.log.Debug("get account failed: %v", err)
			return nil, err
		}
		err = c.validateSourceAccountInstantFX(account, data.FromCurrency.ToString())
		if err != nil {
			return nil, err
		}

		entityDto.Source.Id = account.Id
		entityDto.Source.Source = constants.TransactionSourceAccount
		entityDto.Source.Balance = account.Balance
		entityDto.Source.Currency = account.Currency
		entityDto.Source.Provider = constants.Provider(account.DefaultAccountDetails.Provider)

		entityDto.Source.AccountName = account.DefaultAccountDetails.AccountName
		entityDto.Source.AccountNumber = account.DefaultAccountDetails.AccountNumber
		entityDto.Source.BankName = account.DefaultAccountDetails.BankName
		entityDto.Source.BankAddress = account.DefaultAccountDetails.BankAddress
		entityDto.Source.ProviderReference = &account.DefaultAccountDetails.VirtualAccountId // needed for the new anchor flow

	case constants.TransactionSourceCryptoWallet:
		cryptoWallet, err := c.repo.GetCryptoWallet(ctx, helpers.Map{"id": data.SourceId, "business_id": user.BusinessId, "display_symbol": data.FromCurrency.ToString(), "network": data.FromNetwork.String()})
		if err != nil {
			c.log.Debug("get crypto wallet failed: %v", err)
			return nil, err
		}
		// check if account is active
		if cryptoWallet.Status != constants.CryptoWalletStatusActive.String() {
			return nil, message.ErrCryptoWalletNotActive
		}
		if cryptoWallet.Status == constants.CryptoWalletStatusPND.String() {
			return nil, message.ErrAccountRestricted
		}

		entityDto.Source.Id = cryptoWallet.Id
		entityDto.Source.Source = constants.TransactionSourceCryptoWallet
		entityDto.Source.Balance = cryptoWallet.Balance
		entityDto.Source.Currency = cryptoWallet.DisplaySymbol
		entityDto.Source.Network = &cryptoWallet.Network
		entityDto.Source.ProviderReference = &cryptoWallet.ProviderReference
		entityDto.Source.Provider = constants.Provider(cryptoWallet.Provider)
		entityDto.Source.WalletAddress = &cryptoWallet.WalletAddress
	default:
		return nil, message.ErrInvalidInstantFXSource(data.Source.ToString())
	}
	switch data.Destination {
	case constants.TransactionDestinationBeneficiary:
		// get source beneficiary details matching the toCurrency
		beneficiary, err := c.repo.GetBeneficiary(ctx, helpers.Map{"id": data.DestinationId, "business_id": user.BusinessId, "currency": data.ToCurrency.ToString()})
		if err != nil {
			c.log.Debug("get beneficiary failed: %v", err)
			return nil, err
		}
		// validate beneficiary currency
		if beneficiary.Currency != data.ToCurrency.ToString() {
			return nil, message.ErrCurrencyMismatch
		}

		entityDto.Destination.Id = beneficiary.Id
		entityDto.Destination.Source = data.Destination
		entityDto.Destination.Currency = beneficiary.Currency
		entityDto.Destination.AccountType = beneficiary.AccountType
		entityDto.Destination.AccountName = &beneficiary.AccountName
		entityDto.Destination.AccountNumber = &beneficiary.AccountNumber
		entityDto.Destination.BankName = &beneficiary.BankName
		entityDto.Destination.BankAddress = beneficiary.BankAddress
		entityDto.Destination.RoutingNumber = beneficiary.RoutingNumber
		entityDto.Destination.SwiftCode = beneficiary.SwiftCode
		entityDto.Destination.BankCode = beneficiary.BankCode
		entityDto.Destination.SortCode = beneficiary.SortCode
		entityDto.Destination.PaymentMethod = &beneficiary.PaymentMethod

		entityDto.Destination.Provider = constants.ProviderAnchor // TODO: Update this when we integrate multiple partners based on currency or default provider for business
		//entityDto.Destination.NarrationSlug = helpers.PointerString(fmt.Sprintf("Disbursement to %s - %s", helpers.FromSlug(beneficiary.AccountName), data.Narration))
		//entityDto.Narration = helpers.PointerString(helpers.FromSlug(beneficiary.AccountName))
		entityDto.Narration = fmt.Sprintf("Disbursement to %s - %s", helpers.FromSlug(beneficiary.AccountName), data.Narration)

	case constants.TransactionDestinationExternalWallet:
		// get matching external wallet by id
		externalWallet, err := c.repo.GetExternalWallet(ctx, helpers.Map{"id": data.DestinationId, "business_id": user.BusinessId, "currency": data.ToCurrency.ToString(), "network": data.ToNetwork})
		if err != nil {
			return nil, err
		}

		// if externalWallet is not active, fail fast
		if externalWallet.Status != constants.ExternalWalletStatusActive.String() {
			return nil, message.ErrExternalWalletNotActive
		}
		entityDto.Destination.Id = externalWallet.Id
		entityDto.Destination.Source = constants.TransactionDestinationExternalWallet
		entityDto.Destination.Currency = externalWallet.Currency
		entityDto.Destination.Network = &externalWallet.Network
		entityDto.Destination.WalletAddress = &externalWallet.WalletAddress
		entityDto.Destination.Provider = constants.Provider(externalWallet.Provider)
		entityDto.Destination.WalletAddress = &externalWallet.WalletAddress
		entityDto.Narration = fmt.Sprintf("Disbursement to %s - %s", externalWallet.Slug, data.Narration)
	default:
		return nil, message.ErrInvalidInstantFXDestination(data.Destination.ToString())
	}
	return &entityDto, nil
}
