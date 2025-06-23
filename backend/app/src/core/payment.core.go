package core

import (
	"context"
	"errors"
	"fmt"
	"math/big"
	"strings"
	"time"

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

func (c *Core) TestDebitBalance(ctx context.Context, data *dtos.TransferDto, user *models.User) *response.Response {
	// find and verify balance
	balance, err := c.findAndVerifyBalance(ctx, data.BalanceId, 10)
	if err != nil {
		return response.ServerError(err)
	}
	// lock balance
	// debit to gl account
	amountFloat := big.NewFloat(data.FromAmount)
	amount := models.BigFloat{Float: amountFloat}
	newTxn := &models.Transaction{
		BusinessId:      user.BusinessId,
		Reference:       helpers.GenerateUniqueReferenceId(12),
		Channel:         "app",
		Mode:            "debit",
		TransactionType: "local-transfer",
		FromAmount:      amount,
		FromCurrency:    data.FromCurrency.ToString(),
		ToAmount:        amount,
		Status:          "success",
		ToCurrency:      data.FromCurrency.ToString(),
		ToAccountType:   helpers.PointerString("deposit"),
		ToAccountName:   helpers.PointerString("dada ibrahim"),
		ToAccountNumber: helpers.PointerString("094543219"),
		ToBankName:      helpers.PointerString("UBA"),
		ToBankAddress:   helpers.PointerString("ikeja lagos"),
		ToCountryCode:   helpers.PointerString("NG"),
		CurrentStage:    helpers.PointerInt(1),
		//AgreedRate:      1.0,
		ExpiresAt: helpers.PointerTime(time.Now()),
	}
	txn, err := c.repo.CreateTransaction(ctx, newTxn)
	if err != nil {
		return response.ServerError(err)
	}
	// get gl account
	glAccount, err := c.repo.GetSingleGlAccount(ctx, helpers.Map{"currency": data.FromCurrency, "slug": fmt.Sprintf("%s-main", strings.ToLower(string(data.FromCurrency)))})
	if err != nil {
		return response.ServerError(err)
	}

	glSplit := []models.GlAccountSplit{
		{
			Amount:  amount,
			Balance: *glAccount.Balance,
		},
	}
	result, err := c.CreditBalanceFromGl(ctx, balance.Id, txn.Id, glSplit, amount)
	if err != nil {
		return response.ServerError(err)
	}

	return response.Success(constant.Success, result)
}

func (c *Core) processAnchorPaymentReceived(ctx context.Context, event *banking.AnchorPaymentEventDto) *response.Response {
	return c.processAccountFunding(ctx, event, constants.ProviderAnchor.String()) // anchor account funding
}

func (c *Core) processAccountFunding(ctx context.Context, event *banking.AnchorPaymentEventDto, provider string) *response.Response {
	data := event.Data
	// get account
	accountDetails, err := c.repo.GetAccountDetail(ctx, helpers.Map{"provider": provider, "provider_reference": data.Attributes.Payment.VirtualNuban.AccountId})
	if err != nil {
		return response.ServerError(err)
	}

	account, err := c.repo.GetAccount(ctx, helpers.Map{"id": accountDetails.AccountId})
	if err != nil {
		return response.ServerError(err)
	}
	// check transaction
	existingProcessorData, err := c.repo.GetProcessorData(ctx, helpers.Map{"processor": provider, "processor_ref": data.Attributes.Payment.PaymentId})
	if err != nil && err != message.ErrProcessorDataNotFound {
		return response.ServerError(err)
	}
	if existingProcessorData != nil {
		return response.BadRequest(message.ErrInvalidTransaction)
	}
	amountFloat := big.NewFloat(data.Attributes.Payment.Amount)
	amount := models.BigFloat{Float: amountFloat}
	currency := data.Attributes.Payment.Currency

	result := c.handleDepositForFiatToCrypto(ctx, account, amount)
	if result.Error != nil && !errors.Is(result.Error, message.ErrTransactionWithAmountNotFound) {
		return response.ServerError(result.Error) //TODO: need discussion
	}

	// create new txn object
	txnType := constants.TransactionTypeAccountFunding
	reference := helpers.GenerateTransactionReference(8, txnType.GetTag())
	// create transaction
	newTransaction := &models.Transaction{
		Id:                uuid.New(),
		BusinessId:        account.BusinessId,
		Source:            constants.TransactionSourceAccount,
		SourceId:          account.Id,
		Reference:         reference,
		Channel:           constants.TransactionChannelApp.ToString(),
		Mode:              constants.TransactionModeCredit.ToString(),
		TransactionType:   txnType.ToString(),
		Status:            constants.TransactionStatusSuccess.ToString(),
		FromAmount:        amount,
		FromCurrency:      currency,
		ToAmount:          amount,
		ToCurrency:        currency,
		FeeCurrency:       currency,
		Narration:         &data.Attributes.Payment.Narration,
		FromAccountName:   &data.Attributes.Payment.CounterParty.AccountName,
		FromAccountNumber: &data.Attributes.Payment.CounterParty.AccountNumber,
		FromBankName:      &data.Attributes.Payment.CounterParty.Bank.Name,
	}
	// build processor data
	processorData := &models.ProcessorData{
		Object:       "transaction",
		ObjectRef:    newTransaction.Id,
		Processor:    constants.ProviderFireblocks.String(),
		ProcessorRef: data.Attributes.Payment.PaymentId,
	}

	// get gl account
	glAccount, err := c.repo.GetSingleGlAccount(ctx, helpers.Map{
		"provider": provider,
		"currency": currency,
		"slug":     fmt.Sprintf("%s-main", strings.ToLower(currency)),
	})
	if err != nil {
		return response.ServerError(err)
	}

	glSplit := []models.GlAccountSplit{
		{
			Amount:  amount,
			Balance: *glAccount.Balance,
		},
	}

	// crete transaction and processor data in a db transaction
	newTxn, err := c.repo.CreateTransactionWithProcessorData(ctx, newTransaction, processorData)
	if err != nil {
		return response.ServerError(err)
	}

	// debit gl account to credit balance
	_, err = c.CreditBalanceFromGl(ctx, account.BalanceId, newTransaction.Id, glSplit, amount)
	if err != nil {
		return response.ServerError(err)
	}

	if err = c.sendTransactionAccountFundingNotification(ctx, newTxn, account); err != nil {
		c.log.Debug(">>>>> Account Funding sendAccountTransactionNotification error: %v", err)
	}

	return response.Success(constant.Success, nil)
}

func (c *Core) sendTransactionAccountFundingNotification(ctx context.Context, txn *models.Transaction, account *models.Account) error {
	business, err := c.repo.GetBusiness(ctx, helpers.Map{"id": account.BusinessId})
	if err != nil {
		return err
	}

	// !!! TODO Cater for fee
	balance, err := c.repo.GetBalanceById(ctx, account.BalanceId)
	if err != nil {
		return err
	}
	content := helpers.Map{
		"settledAmount":  helpers.FormatMoney(txn.FromCurrency, helpers.SubtractBigFloat(txn.FromAmount.Float, big.NewFloat(txn.Fee)), constants.Currency(txn.FromCurrency).HasMinor()),
		"amount":         helpers.FormatMoney(txn.FromCurrency, txn.FromAmount.Float, constants.Currency(txn.FromCurrency).HasMinor()),
		"fee":            helpers.FormatMoney(txn.FromCurrency, big.NewFloat(txn.Fee), constants.Currency(txn.FromCurrency).HasMinor()),
		"type":           helpers.FormatTransactionType(txn.TransactionType),
		"mode":           txn.Mode,
		"name":           business.CompanyName,
		"narration":      txn.Narration,
		"reference":      txn.Reference,
		"accountName":    txn.FromAccountName,
		"accountNumber":  txn.FromAccountNumber,
		"bankName":       txn.FromBankName,
		"currentBalance": helpers.FormatMoney(txn.FromCurrency, balance.AvailableBalance.Float, constants.Currency(txn.FromCurrency).HasMinor()),
		"subject":        fmt.Sprintf("%s Transaction Completed", txn.FromCurrency),
		"date":           helpers.FormatTime(txn.CreatedAt, "Africa/Lagos"),
	}
	user := &models.NotificationUser{
		Email: business.Email,
	}

	return c.SendNotification(ctx, user, constant.NotificationTemplateTransactionAccountFunding, content)
}

// CryptoWalletToWalletTransfer initiates a new crypto wallet-to-wallet transfer
func (c *Core) CryptoWalletToWalletTransfer(ctx context.Context, data *dtos.CryptoWalletToWalletTransferDto, user *models.User, source *models.AuditSource) *response.Response {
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

	// get destination crypto wallet by wallet address and token
	destCryptoWallet, err := c.repo.GetCryptoWallet(ctx, helpers.Map{"wallet_address": data.WalletAddress, "display_symbol": data.Token.ToString(), "network": data.Network.String()})
	if err != nil {
		return response.BadRequest(err)
	}

	// assert that only supported crypto tokens are allowed
	if err = data.Token.IsCryptoAndSupported(constants.Network(destCryptoWallet.Network)); err != nil {
		return response.BadRequest(err)
	}

	// you cannot transfer to self
	if destCryptoWallet.BusinessId == user.BusinessId {
		c.log.Debug("destination wallet business_id is equal to source business_id")
		return response.BadRequest(message.ErrTransferToSelfNotAllowed)
	}

	// check if destination business id exists on record
	destBusiness, err := c.repo.GetBusiness(ctx, helpers.Map{"id": destCryptoWallet.BusinessId})
	if err != nil {
		return response.ServerError(err)
	}

	// using the token and network, search if we have the crypto wallet already created for business
	sourceCryptoWallet, err := c.repo.GetCryptoWallet(ctx, helpers.Map{"business_id": sourceBusiness.Id, "display_symbol": data.Token.ToString(), "network": data.Network.String()})
	if err != nil {
		return response.ServerError(err)
	}

	// find asset details in supported assets, if not available, fail fast
	assetDetails, err := c.findSupportedAsset(ctx, data.Token.ToString(), sourceCryptoWallet.Network)
	if err != nil {
		return response.BadRequest(err)
	}

	// calculate fees on the fly
	feesResponse := c.getCryptoWalletToWalletTransferFee(ctx, sourceCryptoWallet.ProviderReference, data.Token, assetDetails.LegacyId, data.Amount, destCryptoWallet.ProviderReference)
	if feesResponse.Error != nil {
		return response.ServerError(feesResponse.Error)
	}
	fee, ok := feesResponse.Data.(dtos.CryptoTransactionFeeResponseDto)
	if !ok {
		c.log.Debug("failed to cast feesResponse.Data to *models.Fee")
		return response.ServerError(message.ErrSomethingWentWrong)
	}

	sourceBalance, err := c.findAndVerifyBalance(ctx, sourceCryptoWallet.BalanceId, 10)
	if err != nil {
		return response.ServerError(err)
	}

	// add amount + internal fee + network fee
	totalAmount := models.BigFloat{Float: helpers.CreateNewBigFloat(data.Amount)}
	feeAmount := models.BigFloat{Float: helpers.CreateNewBigFloat(fee.Fee)}
	NetworkFeeAmount := models.BigFloat{Float: helpers.CreateNewBigFloat(fee.NetworkFee)}

	totalAmount.Add(totalAmount.Float, feeAmount.Float)
	totalAmount.Add(totalAmount.Float, NetworkFeeAmount.Float)

	// let's ensure there is sufficient balance
	if sourceBalance.AvailableBalance.Float.Cmp(totalAmount.Float) == -1 {
		c.log.Debug("insufficient internal ledger balance: %s", sourceBalance.AvailableBalance.String())
		return response.BadRequest(message.ErrInsufficientBalance)
	}

	// generate unique reference id for external transaction
	txnType := constants.TransactionTypeCryptoWalletToWallet
	externalTrxRef := helpers.GenerateTransactionReference(8, txnType.GetTag())

	// set destination
	destination := models.TransactionDestination{
		Id:   destCryptoWallet.ProviderReference,
		Type: models.PeerTypeVaultAccount,
	}
	narration := fmt.Sprintf("Wallet Transfer to %s - %s", destBusiness.Slug, data.Narration)

	// amount sent to provider will be - data.Amount
	amountBigFloat := models.BigFloat{Float: helpers.CreateNewBigFloat(data.Amount)}

	transactionResponse, err := c.fireblocksService.TransferFundsFromVaultToVaultAccount(ctx, models.CreateVaultTransactionRequest{
		AssetID: assetDetails.LegacyId,
		Amount:  amountBigFloat.String(),
		Source: models.TransactionSource{
			Id:   sourceCryptoWallet.ProviderReference,
			Type: models.PeerTypeVaultAccount,
		},
		Destination:  destination,
		Note:         narration,
		ExternalTxId: &externalTrxRef,
	}, uuid.NewString())
	if err != nil {
		return response.ServerError(err)
	}
	trxDestination := constants.TransactionSourceCryptoWallet

	// add total fees
	totalFees := fee.Fee + fee.NetworkFee

	// create a transaction record internally - the debit first
	network := sourceCryptoWallet.Network
	newDebitTxn := models.Transaction{
		BusinessId:      sourceBusiness.Id,
		Source:          constants.TransactionSourceCryptoWallet,
		SourceId:        sourceCryptoWallet.Id,
		Destination:     &trxDestination,
		DestinationId:   &destCryptoWallet.Id,
		Reference:       externalTrxRef,
		Channel:         constants.TransactionChannelApp.ToString(),
		Mode:            constants.TransactionModeDebit.ToString(),
		TransactionType: txnType.ToString(),
		Status:          constants.TransactionStatusPending.ToString(),
		FromAddress:     &sourceCryptoWallet.WalletAddress,
		ToAddress:       &destCryptoWallet.WalletAddress,
		FromAmount:      amountBigFloat, // original amount sent
		FromCurrency:    data.Token.ToString(),
		FromNetwork:     &network,
		ToAmount:        amountBigFloat, // original amount sent
		ToCurrency:      data.Token.ToString(),
		ToNetwork:       &network,
		Narration:       &narration,
		Fee:             totalFees,
		FeeCurrency:     data.Token.ToString(),
		FeeBreakdown: models.FeeBreakdownData{Data: []models.FeeBreakdown{
			{
				Provider: constants.ProviderFireblocks,
				Fee:      fee.NetworkFee,
			},
			{
				Provider: constants.ProviderVaulta,
				Fee:      fee.Fee,
			},
		}},
	}

	transaction, err := c.repo.CreateTransaction(ctx, &newDebitTxn)
	if err != nil {
		return response.ServerError(err)
	}

	// let's send it to the background
	go func(ctx context.Context, transactionId uuid.UUID, processorReference string) {
		// send to processor-data table
		processorData := &models.ProcessorData{
			Object:       "transaction",
			ObjectRef:    transactionId,
			Processor:    constants.ProviderFireblocks.String(),
			ProcessorRef: processorReference,
		}
		processorData, err = c.repo.CreateProcessorData(ctx, processorData)
		if err != nil {
			return
		}
	}(ctx, transaction.Id, transactionResponse.Id)

	// debit source wallet to lien
	if _, err = c.DebitBalanceToLien(ctx, sourceCryptoWallet.BalanceId, &newDebitTxn, totalAmount); err != nil {
		return response.ServerError(err)
	}

	// add to audit log
	if err = c.logCryptoWalletTransactionCreated(ctx, user, data, sourceCryptoWallet.Id, source); err != nil {
		c.log.Debug(">>>>> ERROR ADDING CRYPTO WALLET TRANSACTION CREATED ACTION TO AUDIT LOG: %v", err)
	}

	return response.Success(constants.CryptoWalletTransactionSuccessfullyCreated, transaction)
}

// CryptoWalletToExternalWalletTransfer initiates a new crypto wallet to external wallet transfer
func (c *Core) CryptoWalletToExternalWalletTransfer(ctx context.Context, data *dtos.CryptoWalletToExternalWalletTransferDto, user *models.User, source *models.AuditSource) *response.Response {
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

	// assert that only supported crypto tokens are allowed
	if err = data.Token.IsCryptoAndSupported(data.Network); err != nil {
		return response.BadRequest(err)
	}

	// using the token and network, search if we have the crypto wallet already created for business
	sourceCryptoWallet, err := c.repo.GetCryptoWallet(ctx, helpers.Map{"business_id": sourceBusiness.Id, "display_symbol": data.Token.ToString(), "network": data.Network.String()})
	if err != nil {
		return response.ServerError(err)
	}

	// find asset details in supported assets, if not available, fail fast
	assetDetails, err := c.findSupportedAsset(ctx, data.Token.ToString(), data.Network.String())
	if err != nil {
		return response.BadRequest(err)
	}

	// get matching external wallet by id
	externalWallet, err := c.repo.GetExternalWallet(ctx, helpers.Map{"id": data.ExternalWalletId, "currency": data.Token.ToString(), "network": data.Network.String()})
	if err != nil {
		return response.BadRequest(err)
	}

	// if externalWallet is not active, fail fast
	if externalWallet.Status != constants.ExternalWalletStatusActive.String() {
		return response.BadRequest(message.ErrExternalWalletNotActive)
	}

	// calculate fees on the fly
	feesResponse := c.getCryptoWalletToExternalWalletTransferFee(ctx, sourceCryptoWallet.ProviderReference, data.Token, assetDetails.LegacyId, data.Amount, externalWallet.WalletAddress)
	if feesResponse.Error != nil {
		return response.ServerError(feesResponse.Error)
	}
	fee, ok := feesResponse.Data.(dtos.CryptoTransactionFeeResponseDto)
	if !ok {
		c.log.Debug("failed to cast feesResponse.Data to *models.Fee")
		return response.ServerError(message.ErrSomethingWentWrong)
	}

	sourceBalance, err := c.findAndVerifyBalance(ctx, sourceCryptoWallet.BalanceId, 10)
	if err != nil {
		return response.ServerError(err)
	}

	// add amount + internal fee + network fee
	totalAmount := models.BigFloat{Float: helpers.CreateNewBigFloat(data.Amount)}
	feeAmount := models.BigFloat{Float: helpers.CreateNewBigFloat(fee.Fee)}
	NetworkFeeAmount := models.BigFloat{Float: helpers.CreateNewBigFloat(fee.NetworkFee)}

	totalAmount.Add(totalAmount.Float, feeAmount.Float)
	totalAmount.Add(totalAmount.Float, NetworkFeeAmount.Float)

	// let's ensure there is sufficient balance
	if sourceBalance.AvailableBalance.Float.Cmp(totalAmount.Float) == -1 {
		c.log.Debug("insufficient internal ledger balance: %s", sourceBalance.AvailableBalance.String())
		return response.BadRequest(message.ErrInsufficientBalance)
	}

	// generate unique reference id for external transaction
	txnType := constants.TransactionTypeCryptoWalletPayout
	externalTrxRef := helpers.GenerateTransactionReference(8, txnType.GetTag())

	// set destination
	destination := models.TransactionDestination{
		Type:           models.PeerTypeOneTimeAddress,
		OneTimeAddress: &models.TransactionOneTimeAddress{Address: externalWallet.WalletAddress},
	}
	narration := fmt.Sprintf("Wallet Transfer to %s - %s", externalWallet.Slug, data.Narration)

	// amount sent to provider will be - data.Amount
	amountBigFloat := models.BigFloat{Float: helpers.CreateNewBigFloat(data.Amount)}

	// add total fees
	totalFees := fee.Fee + fee.NetworkFee

	transactionResponse, err := c.fireblocksService.TransferFundsFromVaultToVaultAccount(ctx, models.CreateVaultTransactionRequest{
		AssetID: assetDetails.LegacyId,
		Amount:  amountBigFloat.String(),
		Source: models.TransactionSource{
			Id:   sourceCryptoWallet.ProviderReference,
			Type: models.PeerTypeVaultAccount,
		},
		Destination:  destination,
		Note:         narration,
		ExternalTxId: &externalTrxRef,
	}, uuid.NewString())
	if err != nil {
		return response.ServerError(err)
	}
	trxDestination := constants.TransactionSourceCryptoWallet

	// create a transaction record internally - the debit first
	network := data.Network.String()
	newDebitTxn := models.Transaction{
		BusinessId:      sourceBusiness.Id,
		Source:          constants.TransactionSourceCryptoWallet,
		SourceId:        sourceCryptoWallet.Id,
		Destination:     &trxDestination,
		DestinationId:   &externalWallet.Id,
		Reference:       externalTrxRef,
		Channel:         constants.TransactionChannelApp.ToString(),
		Mode:            constants.TransactionModeDebit.ToString(),
		TransactionType: txnType.ToString(),
		Status:          constants.TransactionStatusPending.ToString(),
		FromAddress:     &sourceCryptoWallet.WalletAddress,
		ToAddress:       &externalWallet.WalletAddress,
		FromAmount:      amountBigFloat, // original amount sent
		FromCurrency:    data.Token.ToString(),
		FromNetwork:     &network,
		ToAmount:        amountBigFloat, // original amount sent
		ToCurrency:      data.Token.ToString(),
		ToNetwork:       &network,
		Narration:       &narration,
		Fee:             totalFees,
		FeeCurrency:     data.Token.ToString(),
		FeeBreakdown: models.FeeBreakdownData{Data: []models.FeeBreakdown{
			{
				Provider: constants.ProviderFireblocks,
				Fee:      fee.NetworkFee,
			},
			{
				Provider: constants.ProviderVaulta,
				Fee:      fee.Fee,
			},
		}},
	}

	transaction, err := c.repo.CreateTransaction(ctx, &newDebitTxn)
	if err != nil {
		return response.ServerError(err)
	}

	// let's send it to the background
	go func(ctx context.Context, transactionId uuid.UUID, processorReference string) {
		// send to processor-data table
		processorData := &models.ProcessorData{
			Object:       "transaction",
			ObjectRef:    transactionId,
			Processor:    constants.ProviderFireblocks.String(),
			ProcessorRef: processorReference,
		}
		processorData, err = c.repo.CreateProcessorData(ctx, processorData)
		if err != nil {
			return
		}
	}(ctx, transaction.Id, transactionResponse.Id)

	// debit source wallet to lien
	if _, err = c.DebitBalanceToLien(ctx, sourceCryptoWallet.BalanceId, &newDebitTxn, totalAmount); err != nil {
		return response.ServerError(err)
	}

	// add to audit log
	if err = c.logCryptoWalletTransactionCreated(ctx, user, data, sourceCryptoWallet.Id, source); err != nil {
		c.log.Debug(">>>>> ERROR ADDING CRYPTO WALLET TRANSACTION CREATED ACTION TO AUDIT LOG: %v", err)
	}

	return response.Success(constants.CryptoWalletTransactionSuccessfullyCreated, transaction)
}

// InitiateFiatToCryptoTransferViaDeposit initiates a new instant fiat to crypto transfer via bank deposit
func (c *Core) InitiateFiatToCryptoTransferViaDeposit(ctx context.Context, data *dtos.InstantFiatToCryptoTransferDto, user *models.User, source *models.AuditSource) *response.Response {
	// first verify 2fa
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
	rate, err := c.repo.GetLatestExchangeRate(ctx, helpers.Map{"id": data.ExchangeRateId, "from_currency": data.FromCurrency, "to_currency": data.ToCurrency})
	if err != nil {
		return response.ServerError(err)
	}
	// confirm that the exchange rate is still valid for the next 5 minutes - we're taking into account time to receive webhook notification
	if rate.ExpiresAt == nil || (rate.ExpiresAt != nil && rate.ExpiresAt.Sub(time.Now().UTC()) < time.Duration(5*time.Minute)) {
		c.log.Debug("cannot use an exchange rate that will soon expire")
		return response.ServerError(message.ErrExchangeRateExpired)
	}

	// check that we support the fromCurrency for this operation
	if err = data.FromCurrency.IsFiatAndSupported(); err != nil {
		return response.BadRequest(err)
	}

	// you cannot transfer to same currency
	if data.FromCurrency == data.ToCurrency {
		c.log.Debug("destination currency is equal to source currency")
		return response.BadRequest(message.ErrCurrencyMismatch)
	}

	// validate transfer path
	if err = validateTransferPath(data.FromCurrency, data.ToCurrency); err != nil {
		return response.BadRequest(err)
	}

	// get source account matching the fromCurrency
	account, err := c.repo.GetAccount(ctx, helpers.Map{"business_id": user.BusinessId, "currency": data.FromCurrency.ToString()})
	if err != nil {
		return response.ServerError(err)
	}

	// check if account is active
	if account.Status != constants.AccountStatusActive.ToString() {
		return response.BadRequest(message.ErrAccountNotActive)
	}

	if account.DefaultAccountDetails == nil {
		c.log.Debug("account: %v has no default account details", account.Id)
		return response.BadRequest(message.ErrSomethingWentWrong)
	}

	// get external wallet by id
	externalWallet, err := c.repo.GetExternalWallet(ctx, helpers.Map{"id": data.ExternalWalletId, "currency": data.ToCurrency.ToString()})
	if err != nil {
		return response.BadRequest(err)
	}

	// if externalWallet is not active, fail fast
	if externalWallet.Status != constants.ExternalWalletStatusActive.String() {
		return response.BadRequest(message.ErrExternalWalletNotActive)
	}

	fireblocksBusinessId := c.Config.FireblocksBusinessId
	if fireblocksBusinessId == "" {
		c.log.Debug("fireblocks business id is empty, exiting...")
		return response.ServerError(message.ErrSomethingWentWrong)
	}

	// get crypto wallet details for fireblocks
	fireblocksCryptoWallet, err := c.repo.GetCryptoWallet(ctx, helpers.Map{"business_id": fireblocksBusinessId, "display_symbol": data.ToCurrency.ToString(), "network": data.ToNetwork.String()})
	if err != nil {
		return response.ServerError(err)
	}

	// find asset details in supported assets, if not available, fail fast
	assetDetails, err := c.findSupportedAsset(ctx, data.ToCurrency.ToString(), data.ToNetwork.String())
	if err != nil {
		return response.BadRequest(err)
	}

	// calculate fees on the fly
	feesResponse := c.getCryptoWalletToExternalWalletTransferFee(ctx, fireblocksCryptoWallet.ProviderReference, data.ToCurrency, assetDetails.LegacyId, data.Amount, externalWallet.WalletAddress)
	if feesResponse.Error != nil {
		return response.ServerError(feesResponse.Error)
	}
	fee, ok := feesResponse.Data.(dtos.CryptoTransactionFeeResponseDto)
	if !ok {
		c.log.Debug("failed to cast feesResponse.Data to *models.Fee")
		return response.ServerError(message.ErrSomethingWentWrong)
	}

	// calculate equivalent amount in toCurrency
	equivalentToAmount := calculateConversionAmount(rate, data.Amount, data.FromCurrency, data.ToCurrency) / 100 // cater for decimals
	if equivalentToAmount == 0 {
		c.log.Debug("total equivalent to_amount is zero. please investigate")
		return response.ServerError(message.ErrSomethingWentWrong)
	}

	// get equivalent of fee.Fee and fee.NetworkFee in NGN
	feeInNGN := calculateConversionAmount(rate, fee.Fee, data.FromCurrency, data.ToCurrency)
	networkFeeInNGN := calculateConversionAmount(rate, fee.NetworkFee, data.FromCurrency, data.ToCurrency)
	equivalentTotalFeeNGN := feeInNGN + networkFeeInNGN

	// amount in destination currency
	totalEquivalentToAmount := models.BigFloat{Float: helpers.CreateNewBigFloat(equivalentToAmount)}
	totalEquivalentFeeAmount := models.BigFloat{Float: helpers.CreateNewBigFloat(equivalentTotalFeeNGN)}

	totalFromAmount := models.BigFloat{Float: helpers.CreateNewBigFloat(data.Amount)}
	// add total equivalent amount + equivalent fee amount in NGN
	totalFromAmount.Add(totalFromAmount.Float, totalEquivalentFeeAmount.Float)

	// generate unique reference id for external transaction
	externalTrxRef := helpers.GenerateUniqueReferenceId(16)
	narration := fmt.Sprintf("Instant Cross Border Payment to %s - %s", externalWallet.Slug, data.Narration)
	trxDestination := constants.TransactionSourceCryptoWallet

	// create a transaction record internally - the debit first
	network := externalWallet.Network
	newDebitTxn := models.Transaction{
		BusinessId:      sourceBusiness.Id,
		SourceId:        account.Id, // we're using the account id
		Source:          constants.TransactionSourceAccount,
		Destination:     &trxDestination,
		DestinationId:   &externalWallet.Id,
		SystemRateId:    &rate.Id,
		Reference:       externalTrxRef,
		Channel:         constants.TransactionChannelApp.ToString(),
		Mode:            constants.TransactionModeDebit.ToString(),
		TransactionType: constants.TransactionTypeDepositInstantFX.ToString(), // instant-fx
		Status:          constants.TransactionStatusPending.ToString(),
		FromAmount:      totalFromAmount, // expected amount to be sent via deposit - includes fee also
		FromCurrency:    data.FromCurrency.ToString(),
		ToAmount:        totalEquivalentToAmount, // original amount converted to destination currency
		ToCurrency:      data.ToCurrency.ToString(),
		ToNetwork:       &network,
		Fee:             equivalentTotalFeeNGN,
		FeeBreakdown: models.FeeBreakdownData{Data: []models.FeeBreakdown{
			{
				Provider: constants.ProviderFireblocks,
				Fee:      networkFeeInNGN,
			},
			{
				Provider: constants.ProviderVaulta,
				Fee:      feeInNGN,
			},
		}},
		FeeCurrency: data.FromCurrency.ToString(),
		Narration:   &narration,
		ExpiresAt:   rate.ExpiresAt,
		ToAddress:   &externalWallet.WalletAddress,
	}

	// then we can create the transaction record
	transaction, err := c.repo.CreateTransaction(ctx, &newDebitTxn)
	if err != nil {
		return response.ServerError(err)
	}

	// add to audit log
	if err = c.logFiatToCryptoTransactionCreated(ctx, user, data, account.Id, source); err != nil {
		c.log.Debug(">>>>> ERROR ADDING FIAT TO CRYPTO TRANSACTION CREATED ACTION TO AUDIT LOG: %v", err)
	}

	return response.Success(constants.FiatToCryptoTransactionSuccessfullyCreated, transaction)
}

func (c *Core) handleDepositForFiatToCrypto(ctx context.Context, account *models.Account, amount models.BigFloat) *response.Response {
	existingTransaction, err := c.repo.GetTransaction(ctx, helpers.Map{"to_amount": amount, "transaction_type": constants.TransactionTypeDepositInstantFX.ToString()})
	if err != nil {
		return response.ServerError(message.ErrTransactionWithAmountNotFound)
	}
	if existingTransaction.ExpiresAt.Sub(time.Now().UTC()) < 0 {
		c.log.Debug("transaction has expired")
		return response.BadRequest(message.ErrExchangeRateExpired)
	}
	if existingTransaction.Status != constants.TransactionStatusPending.ToString() { // or, awaiting_deposit
		return response.BadRequest(message.ErrTransactionAlreadyProcessed)
	}
	// compare amounts
	if existingTransaction.FromAmount.Cmp(amount.Float) != 0 {
		c.log.Debug("received amount: %s does not match expected amount: %s", amount.String(), existingTransaction.FromAmount.String())
		return response.BadRequest(message.ErrTransactionCannotBeProcessed)
	}

	// get external wallet by id
	externalWallet, err := c.repo.GetExternalWallet(ctx, helpers.Map{"id": existingTransaction.DestinationId})
	if err != nil {
		return response.BadRequest(err)
	}

	// if externalWallet is not active, fail fast
	if externalWallet.Status != constants.ExternalWalletStatusActive.String() {
		return response.BadRequest(message.ErrExternalWalletNotActive)
	}

	fireblocksBusinessId := c.Config.FireblocksBusinessId
	if fireblocksBusinessId == "" {
		c.log.Debug("fireblocks business id is empty, exiting...")
		return response.ServerError(message.ErrSomethingWentWrong)
	}

	// get crypto wallet details for fireblocks
	fireblocksCryptoWallet, err := c.repo.GetCryptoWallet(ctx, helpers.Map{"business_id": fireblocksBusinessId, "display_symbol": existingTransaction.ToCurrency, "network": existingTransaction.ToNetwork})
	if err != nil {
		return response.ServerError(err)
	}

	// confirm fireblocks internal ledger balance
	fireblocksSourceBalance, err := c.findAndVerifyBalance(ctx, fireblocksCryptoWallet.BalanceId, 10)
	if err != nil {
		return response.ServerError(err)
	}

	// let's ensure there is sufficient balance
	if fireblocksSourceBalance.AvailableBalance.Float.Cmp(existingTransaction.ToAmount.Float) == -1 {
		c.log.Debug("insufficient internal ledger balance: %s", fireblocksSourceBalance.AvailableBalance.String())
		return response.BadRequest(message.ErrSomethingWentWrong)
	}

	// set destination
	destination := models.TransactionDestination{
		Type:           models.PeerTypeOneTimeAddress,
		OneTimeAddress: &models.TransactionOneTimeAddress{Address: externalWallet.WalletAddress},
	}

	// send the credit transaction to fireblocks
	transactionResponse, err := c.fireblocksService.TransferFundsFromVaultToVaultAccount(ctx, models.CreateVaultTransactionRequest{
		AssetID: *externalWallet.AssetId,
		Amount:  existingTransaction.ToAmount.String(),
		Source: models.TransactionSource{
			Id:   fireblocksCryptoWallet.ProviderReference,
			Type: models.PeerTypeVaultAccount,
		},
		Destination:  destination,
		Note:         *existingTransaction.Narration,
		ExternalTxId: &existingTransaction.Reference,
	}, uuid.NewString())
	if err != nil {
		return response.ServerError(err)
	}

	processorData := &models.ProcessorData{
		Object:       "transaction",
		ObjectRef:    existingTransaction.Id,
		Processor:    constants.ProviderFireblocks.String(),
		ProcessorRef: transactionResponse.Id,
	}

	_, err = c.repo.CreateProcessorData(ctx, processorData)
	if err != nil {
		return response.ServerError(message.ErrSomethingWentWrong)
	}

	// debit source wallet to lien
	if _, err = c.DebitBalanceToLien(ctx, account.BalanceId, existingTransaction, existingTransaction.FromAmount); err != nil {
		return response.ServerError(err)
	}

	// TODO: do we need to add log?
	return response.Success(constant.Success, nil)
}

// InitiateFiatToCryptoTransferFromBalance initiates a new instant fiat to crypto transfer from business balance
func (c *Core) InitiateFiatToCryptoTransferFromBalance(ctx context.Context, data *dtos.InstantFiatToCryptoTransferDto, user *models.User, source *models.AuditSource) *response.Response {
	// first verify 2fa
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
	rate, err := c.repo.GetLatestExchangeRate(ctx, helpers.Map{"id": data.ExchangeRateId, "from_currency": data.FromCurrency, "to_currency": data.ToCurrency})
	if err != nil {
		return response.ServerError(err)
	}
	// confirm that the exchange rate is still valid for the next 5 minutes - we're taking into account time to receive webhook notification
	if rate.ExpiresAt == nil || (rate.ExpiresAt != nil && rate.ExpiresAt.Sub(time.Now().UTC()) < time.Duration(5*time.Minute)) {
		c.log.Debug("cannot use an exchange rate that will soon expire")
		return response.ServerError(message.ErrExchangeRateExpired)
	}

	// check that we support the fromCurrency for this operation
	if err = data.FromCurrency.IsFiatAndSupported(); err != nil {
		return response.BadRequest(err)
	}

	// you cannot transfer to same currency
	if data.FromCurrency == data.ToCurrency {
		c.log.Debug("destination currency is equal to source currency")
		return response.BadRequest(message.ErrCurrencyMismatch)
	}

	// validate transfer path
	if err = validateTransferPath(data.FromCurrency, data.ToCurrency); err != nil {
		return response.BadRequest(err)
	}

	// get source account details matching the fromCurrency
	account, err := c.repo.GetAccount(ctx, helpers.Map{"business_id": user.BusinessId, "currency": data.FromCurrency.ToString()})
	if err != nil {
		return response.ServerError(err)
	}

	// check if account is active
	if account.Status != constants.AccountStatusActive.ToString() {
		return response.BadRequest(message.ErrAccountNotActive)
	}

	if account.DefaultAccountDetails == nil {
		c.log.Debug("account: %v has no default account details", account.Id)
		return response.BadRequest(message.ErrSomethingWentWrong)
	}

	// get matching external wallet by id
	externalWallet, err := c.repo.GetExternalWallet(ctx, helpers.Map{"id": data.ExternalWalletId, "currency": data.ToCurrency.ToString()})
	if err != nil {
		return response.BadRequest(err)
	}

	// if externalWallet is not active, fail fast
	if externalWallet.Status != constants.ExternalWalletStatusActive.String() {
		return response.BadRequest(message.ErrExternalWalletNotActive)
	}

	fireblocksBusinessId := c.Config.FireblocksBusinessId
	if fireblocksBusinessId == "" {
		c.log.Debug("fireblocks business id is empty, exiting...")
		return response.ServerError(message.ErrSomethingWentWrong)
	}

	// get crypto wallet details for fireblocks
	fireblocksCryptoWallet, err := c.repo.GetCryptoWallet(ctx, helpers.Map{"business_id": fireblocksBusinessId, "display_symbol": data.ToCurrency.ToString(), "network": data.ToNetwork.String()})
	if err != nil {
		return response.ServerError(err)
	}

	// find asset details in supported assets, if not available, fail fast
	assetDetails, err := c.findSupportedAsset(ctx, data.ToCurrency.ToString(), data.ToNetwork.String())
	if err != nil {
		return response.BadRequest(err)
	}

	// calculate fees on the fly
	feesResponse := c.getCryptoWalletToExternalWalletTransferFee(ctx, fireblocksCryptoWallet.ProviderReference, data.ToCurrency, assetDetails.LegacyId, data.Amount, externalWallet.WalletAddress)
	if feesResponse.Error != nil {
		return response.ServerError(feesResponse.Error)
	}
	fee, ok := feesResponse.Data.(dtos.CryptoTransactionFeeResponseDto)
	if !ok {
		c.log.Debug("failed to cast feesResponse.Data to *models.Fee")
		return response.ServerError(message.ErrSomethingWentWrong)
	}

	// calculate equivalent amount in toCurrency
	equivalentToAmount := calculateConversionAmount(rate, data.Amount, data.FromCurrency, data.ToCurrency) / 100 // cater for decimals
	if equivalentToAmount == 0 {
		c.log.Debug("total equivalent to_amount is zero. please investigate")
		return response.ServerError(message.ErrSomethingWentWrong)
	}

	// get equivalent of fee.Fee and fee.NetworkFee in NGN
	feeInNGN := calculateConversionAmount(rate, fee.Fee, data.FromCurrency, data.ToCurrency)
	networkFeeInNGN := calculateConversionAmount(rate, fee.NetworkFee, data.FromCurrency, data.ToCurrency)
	equivalentTotalFeeNGN := feeInNGN + networkFeeInNGN

	// amount in destination currency
	totalEquivalentToAmount := models.BigFloat{Float: helpers.CreateNewBigFloat(equivalentToAmount)}
	totalEquivalentFeeAmount := models.BigFloat{Float: helpers.CreateNewBigFloat(equivalentTotalFeeNGN)}

	totalFromAmount := models.BigFloat{Float: helpers.CreateNewBigFloat(data.Amount)}
	// add total equivalent amount + equivalent fee amount in NGN
	totalFromAmount.Add(totalFromAmount.Float, totalEquivalentFeeAmount.Float)

	// confirm source internal ledger balance
	sourceBalance, err := c.findAndVerifyBalance(ctx, account.BalanceId, 10)
	if err != nil {
		return response.ServerError(err)
	}

	// let's ensure there is sufficient balance
	if sourceBalance.AvailableBalance.Float.Cmp(totalFromAmount.Float) == -1 {
		c.log.Debug("insufficient internal ledger balance: %s", sourceBalance.AvailableBalance.String())
		return response.BadRequest(message.ErrInsufficientBalance)
	}

	// confirm fireblocks internal ledger balance
	fireblocksSourceBalance, err := c.findAndVerifyBalance(ctx, fireblocksCryptoWallet.BalanceId, 10)
	if err != nil {
		return response.ServerError(err)
	}

	// let's ensure there is sufficient balance
	if fireblocksSourceBalance.AvailableBalance.Float.Cmp(totalEquivalentToAmount.Float) == -1 {
		c.log.Debug("insufficient internal ledger balance: %s", fireblocksSourceBalance.AvailableBalance.String())
		return response.BadRequest(message.ErrSomethingWentWrong)
	}

	// generate unique reference id for external transaction
	externalTrxRef := helpers.GenerateUniqueReferenceId(16)
	narration := fmt.Sprintf("Instant Cross Border Payment to %s - %s", externalWallet.Slug, data.Narration)
	trxDestination := constants.TransactionSourceCryptoWallet

	// set destination
	destination := models.TransactionDestination{
		Type:           models.PeerTypeOneTimeAddress,
		OneTimeAddress: &models.TransactionOneTimeAddress{Address: externalWallet.WalletAddress},
	}

	// create a transaction record internally - the debit first
	network := externalWallet.Network
	newDebitTxn := models.Transaction{
		Id:              uuid.New(),
		BusinessId:      sourceBusiness.Id,
		SourceId:        account.Id, // we're using the account id
		Source:          constants.TransactionSourceAccount,
		Destination:     &trxDestination,
		DestinationId:   &externalWallet.Id,
		SystemRateId:    &rate.Id,
		Reference:       externalTrxRef,
		Channel:         constants.TransactionChannelApp.ToString(),
		Mode:            constants.TransactionModeDebit.ToString(),
		TransactionType: constants.TransactionTypeBalanceInstantFX.ToString(),
		Status:          constants.TransactionStatusPending.ToString(),
		FromAmount:      totalFromAmount, // original amount sent
		FromCurrency:    data.FromCurrency.ToString(),
		ToAmount:        totalEquivalentToAmount, // original amount converted to destination currency
		ToCurrency:      data.ToCurrency.ToString(),
		ToNetwork:       &network,
		Fee:             equivalentTotalFeeNGN,
		FeeBreakdown: models.FeeBreakdownData{Data: []models.FeeBreakdown{
			{
				Provider: constants.ProviderFireblocks,
				Fee:      networkFeeInNGN,
			},
			{
				Provider: constants.ProviderVaulta,
				Fee:      feeInNGN,
			},
		}},
		FeeCurrency: data.FromCurrency.ToString(),
		Narration:   &narration,
		ExpiresAt:   rate.ExpiresAt,
		ToAddress:   &externalWallet.WalletAddress,
	}

	// send the credit transaction to fireblocks
	transactionResponse, err := c.fireblocksService.TransferFundsFromVaultToVaultAccount(ctx, models.CreateVaultTransactionRequest{
		AssetID: *externalWallet.AssetId,
		Amount:  totalEquivalentToAmount.String(),
		Source: models.TransactionSource{
			Id:   fireblocksCryptoWallet.ProviderReference,
			Type: models.PeerTypeVaultAccount,
		},
		Destination:  destination,
		Note:         narration,
		ExternalTxId: &externalTrxRef,
	}, uuid.NewString())
	if err != nil {
		return response.ServerError(err)
	}

	processorData := &models.ProcessorData{
		Object:       "transaction",
		ObjectRef:    newDebitTxn.Id,
		Processor:    constants.ProviderFireblocks.String(),
		ProcessorRef: transactionResponse.Id,
	}

	// then we can create the transaction record alongside the processor data
	transaction, err := c.repo.CreateTransactionWithProcessorData(ctx, &newDebitTxn, processorData)
	if err != nil {
		return response.ServerError(err)
	}

	// debit source wallet to lien
	if _, err = c.DebitBalanceToLien(ctx, account.BalanceId, transaction, totalFromAmount); err != nil {
		return response.ServerError(err)
	}

	// add to audit log
	if err = c.logFiatToCryptoTransactionCreated(ctx, user, data, account.Id, source); err != nil {
		c.log.Debug(">>>>> ERROR ADDING FIAT TO CRYPTO TRANSACTION CREATED ACTION TO AUDIT LOG: %v", err)
	}

	return response.Success(constants.FiatToCryptoTransactionSuccessfullyCreated, transaction)
}

func (c *Core) createProcessorData(ctx context.Context, transactionId uuid.UUID, processorReference string) error {
	processorData := &models.ProcessorData{
		Object:       "transaction",
		ObjectRef:    transactionId,
		Processor:    constants.ProviderFireblocks.String(),
		ProcessorRef: processorReference,
	}
	_, err := c.repo.CreateProcessorData(ctx, processorData)
	return err
}

func validateTransferPath(fromCurrency, toCurrency constants.Currency) error {
	// TODO: update when we begin supporting multiple corridors
	switch {
	case fromCurrency == constants.CurrencyNGN && (toCurrency == constants.CurrencyUSDC || toCurrency == constants.CurrencyUSDT):
	default:
		return message.ErrInvalidTransferPath
	}
	return nil
}
