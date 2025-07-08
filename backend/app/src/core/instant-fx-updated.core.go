package core

import (
	"context"

	"github.com/google/uuid"

	"backend.app/src/common/constant"
	"backend.app/src/common/message"
	"backend.app/src/dtos"
	"github.com/Vaulta-Inc/go-internals/common/constants"
	"github.com/Vaulta-Inc/go-internals/common/helpers"
	"github.com/Vaulta-Inc/go-internals/integrations/banking"
	"github.com/Vaulta-Inc/go-internals/models"
	"github.com/Vaulta-Inc/go-internals/response"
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
	return c.processTransferByCorridor(ctx, data, rate, instantFXEntity, user, source)
}

func (c *Core) processTransferByCorridor(ctx context.Context, data *dtos.InstantFXDto, rate *models.SystemRate, instantFXEntity *dtos.InstantFXEntityDto, user *models.User, source *models.AuditSource) *response.Response {
	fireblocksProviderReference := c.Config.FireblocksVaultaProviderReference

	switch {
	// TODO: add other transfer source and destination corridors here. We need to expressly define what we're processing
	case data.Source == constants.TransactionSourceAccount && data.Destination == constants.TransactionDestinationExternalWallet:
		// find asset details in supported assets, if not available, fail fast
		assetDetails, err := c.findSupportedAsset(ctx, data.ToCurrency.ToString(), data.ToNetwork.String())
		if err != nil {
			return response.BadRequest(err)
		}
		// since the source is from account, it means we're doing wallet-to-external[i.e: from vaulta's fireblocks wallet to business' external wallet]; hence passing vaulta's fireblocks provider reference here
		return c.processSourceTransferUpdated(ctx, data, rate, fireblocksProviderReference, instantFXEntity, assetDetails.LegacyId, user, source)
	case data.Source == constants.TransactionSourceCryptoWallet && data.Destination == constants.TransactionDestinationBeneficiary:
		// find asset details in supported assets, if not available, fail fast
		assetDetails, err := c.findSupportedAsset(ctx, data.FromCurrency.ToString(), data.FromNetwork.String())
		if err != nil {
			return response.BadRequest(err)
		}
		// since the source is from crypto-wallet, it means we're doing wallet to wallet[i.e: from business wallet to vaulta's fireblocks wallet]; we still need to passing vaulta's fireblocks provider reference here
		return c.processSourceTransferUpdated(ctx, data, rate, fireblocksProviderReference, instantFXEntity, assetDetails.LegacyId, user, source)
	default:
		return response.BadRequest(message.ErrInvalidInstantFXSource(data.Source.ToString()))
	}
}

// processAccountSourceTransfer handles transfers from the account source
func (c *Core) processSourceTransferUpdated(ctx context.Context, data *dtos.InstantFXDto, rate *models.SystemRate, fireblocksProviderReference string, instantFXEntity *dtos.InstantFXEntityDto, assetId string, user *models.User, source *models.AuditSource) *response.Response {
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

	// validate internal ledger and provider balances
	provider := getProviderForCurrency(constants.Currency(instantFXEntity.Source.Currency))
	resp := c.validateSourceBalancesUpdated(ctx, data.TransferFundingSourceType, fireblocksProviderReference, instantFXEntity, assetId, calc, provider)
	if resp != nil && resp.Error != nil {
		c.log.Debug("validateSourceBalancesUpdated failed: %v", resp.Error)
		//return resp
	}

	// process based on the funding source type
	switch data.TransferFundingSourceType {
	case constant.TransferFundingSourceTypeDeposit:
		return c.processInstantFXViaDepositUpdated(ctx, data, rate, instantFXEntity, calc, user, source)
	case constant.TransferFundingSourceTypeBalance:
		return c.processAccountSourceTransferViaBalanceUpdated(ctx, data, rate, fireblocksProviderReference, instantFXEntity, assetId, calc, provider, user, source)
	default:
		return response.BadRequest(message.ErrInvalidTransferFundingSource(data.TransferFundingSourceType.String()))
	}
}

// validateSourceBalancesUpdated validates required balances for account source transfers
func (c *Core) validateSourceBalancesUpdated(ctx context.Context, transferFundingSourceType constant.TransferFundingSourceType, providerReference string, instantFXEntity *dtos.InstantFXEntityDto, assetId string, calc *dtos.TransferCalculation, provider constants.Provider) *response.Response {
	// validate source balance if using balance funding
	if transferFundingSourceType != constant.TransferFundingSourceTypeBalance {
		return response.BadRequest(message.ErrInvalidTransferFundingSource(transferFundingSourceType.String()))
	}

	sourceBalance, err := c.findAndVerifyBalance(ctx, instantFXEntity.Source.Balance.Id, 10)
	if err != nil {
		c.log.Error("failed to find and verify balance: ", err)
		return response.ServerError(err)
	}

	if sourceBalance.AvailableBalance.Float.Cmp(calc.TotalDeductibleAmount.Float) == -1 {
		c.log.Debug("insufficient source balance: %s", sourceBalance.AvailableBalance.String())
		//return response.BadRequest(message.ErrInsufficientBalance)
	}

	// always validate fireblocks balance for account source transfers
	return c.validateProviderBalance(ctx, providerReference, assetId, calc.TotalEquivalentToAmount, provider)
}

// validateProviderBalance validates provider balance
func (c *Core) validateProviderBalance(ctx context.Context, providerId, assetId string, amount models.BigFloat, provider constants.Provider) *response.Response {
	var numericBalance models.BigFloat
	switch provider {
	case constants.ProviderFireblocks:
		vaultAssetBalance, err := c.fireblocksService.GetVaultAssetBalance(ctx, providerId, assetId, uuid.NewString())
		if err != nil {
			return response.ServerError(err)
		}

		// convert to float64
		numericBalance = models.BigFloat{Float: helpers.GetBigFloatFromString(vaultAssetBalance.Available)}

	case constants.ProviderAnchor:
		anchorBalance, err := c.banking.Anchor.GetBalance(providerId)
		if err != nil {
			return response.ServerError(err)
		}
		numericBalance = models.BigFloat{Float: helpers.CreateNewBigFloat(float64(anchorBalance.AvailableBalance))}
	default:
		c.log.Error("provider not supported: ", provider)
		return response.BadRequest(message.ErrSomethingWentWrong)

	}

	// let's ensure there is sufficient balance
	if numericBalance.Float.Cmp(amount.Float) == -1 {
		c.log.Debug("insufficient balance ==> %s \t requested amount: %s", numericBalance.String(), amount.String())
		return response.ServerError(message.ErrSomethingWentWrong)
	}
	return nil
}

// processAccountSourceTransferViaBalanceUpdated handles balance-based funding source for instant fx
func (c *Core) processAccountSourceTransferViaBalanceUpdated(ctx context.Context, data *dtos.InstantFXDto, rate *models.SystemRate, fireblocksProviderReference string, instantFXEntity *dtos.InstantFXEntityDto, assetId string, calc *dtos.TransferCalculation, provider constants.Provider, user *models.User, source *models.AuditSource) *response.Response {
	transaction := c.buildBaseTransactionData(data, user.BusinessId, rate, instantFXEntity, calc)

	var processorData *models.ProcessorData

	// decide based on provider/currency type
	switch provider {
	case constants.ProviderFireblocks:
		// execute Fireblocks transaction,
		// since we're transferring from vaulta's fireblocks' account, we need to specify the providerReference
		if data.Source == constants.TransactionSourceAccount && data.Destination == constants.TransactionDestinationExternalWallet {
			instantFXEntity.Source.ProviderReference = &fireblocksProviderReference
		}
		transactionResponse, err := c.executeFireblocksTransaction(ctx, instantFXEntity, assetId, calc, transaction.Reference)
		if err != nil {
			c.log.Error("error executing fireblocks transaction: %v", err)
			return response.ServerError(err)
		}
		// build processor data
		processorData = &models.ProcessorData{
			Object:       "transaction",
			ObjectRef:    transaction.Id,
			Processor:    constants.ProviderFireblocks.String(),
			ProcessorRef: transactionResponse.Id,
		}
	case constants.ProviderAnchor:
		c.log.Debug("executing Anchor.BankTransfer ...")
		if instantFXEntity.Source.ProviderReference == nil {
			return response.BadRequest(message.ErrSomethingWentWrong)
		}
		creditAccount := &models.AccountDetail{
			ProviderReference: c.Config.AnchorVaultaMasterAccount,
			AccountType:       string(banking.AnchorAccountTypeDepositAccount),
		}

		debitAccount := &models.AccountDetail{
			ProviderReference: *instantFXEntity.Source.ProviderReference,
			AccountType:       string(banking.AnchorAccountTypeDepositAccount),
		}
		// we also initiate sending to the beneficiary's account
		anchorData, err := c.banking.Anchor.BookTransfer(transaction, transaction.FromAmount.Float, debitAccount, creditAccount)
		if err != nil {
			c.log.Debug("error executing Anchor.BankTransfer: %v", err)
			return response.ServerError(err)
		}
		// build processor data
		processorData = &models.ProcessorData{
			Object:       "transaction",
			ObjectRef:    transaction.Id,
			Processor:    constants.ProviderAnchor.String(),
			ProcessorRef: anchorData.Id,
		}
	default:
		c.log.Error("provider not supported: ", provider)
		return response.BadRequest(message.ErrSomethingWentWrong)
	}

	// create transaction with processor data
	transaction, err := c.repo.CreateTransactionWithProcessorData(ctx, transaction, processorData)
	if err != nil {
		c.log.Error("error adding creating transaction with processor data: %v", err)
		return response.ServerError(err)
	}

	// debit account balance to lien
	if _, err = c.DebitBalanceToLien(ctx, instantFXEntity.Source.Balance.Id, transaction, calc.TotalDeductibleAmount); err != nil {
		c.log.Error("error adding transaction to audit log: %v", err)
		return response.ServerError(err)
	}

	// add to audit log
	if err = c.logInstantFXTransactionCreated(ctx, user, data, transaction.Id, source); err != nil {
		c.log.Debug("error adding instant fx transaction to audit log: %v", err)
	}

	return response.Success(constants.InstantFXTransactionSuccessfullyCreated, transaction)
}

// createBaseTransaction creates the base transaction object
func (c *Core) buildBaseTransactionData(data *dtos.InstantFXDto, businessId uuid.UUID, rate *models.SystemRate, instantFXEntity *dtos.InstantFXEntityDto, calc *dtos.TransferCalculation) *models.Transaction {
	transactionType := constants.TransactionTypeDepositInstantFX
	if data.TransferFundingSourceType == constant.TransferFundingSourceTypeBalance {
		transactionType = constants.TransactionTypeBalanceInstantFX
	}
	externalTrxRef := helpers.GenerateTransactionReference(8, transactionType.GetTag())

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

// processInstantFXViaDepositUpdated handles deposit-based funding
func (c *Core) processInstantFXViaDepositUpdated(ctx context.Context, data *dtos.InstantFXDto, rate *models.SystemRate, instantFXEntity *dtos.InstantFXEntityDto, calc *dtos.TransferCalculation, user *models.User, source *models.AuditSource) *response.Response {
	transaction := c.buildBaseTransactionData(data, user.BusinessId, rate, instantFXEntity, calc)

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
