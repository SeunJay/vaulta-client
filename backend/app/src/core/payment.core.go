package core

import (
	"context"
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
	"github.com/Vaulta-Inc/go-internals/services/converterservice"
)

// CreateDeposit creates a new deposit transaction
func (c *Core) CreateDeposit(ctx context.Context, data *dtos.CreateDepositDto, user *models.User, source *models.AuditSource) *response.Response {
	// check if business id exists on record
	business, err := c.repo.GetBusiness(ctx, helpers.Map{"id": user.BusinessId})
	if err != nil && err != message.ErrBusinessNotFound {
		return response.ServerError(err)
	}
	if business == nil {
		return response.BadRequest(message.ErrBusinessNotFound)
	}

	// confirm that business has been activated
	if business.Status != constants.BusinessStatusActive.ToString() {
		return response.BadRequest(message.ErrBusinessNotActive)
	}

	// get deposit entity
	depositEntity, err := c.getTransactionEntity(ctx, data.Destination.ToString(), data.DestinationId, user.BusinessId)
	if err != nil {
		return response.ServerError(err)
	}
	// get currency settings
	currencySetting, err := c.getSingleCurrencySetting(ctx, constants.Currency(depositEntity.Currency))
	if err != nil {
		return response.ServerError(err)
	}
	// create new txn object
	txn, err := c.createDeposit(ctx, depositEntity, data, business, currencySetting.Providers.DefaultInflow)
	if err != nil {
		return response.ServerError(err)
	}
	// generate deposit ref
	depositRef := helpers.GenerateUniqueReferenceId(6)
	key := fmt.Sprintf("%s:%s", constants.RedisKeyDepositReference.ToString(), depositRef)
	// save deposit ref to redis
	if err = c.redisService.Set(ctx, key, txn.Id.String(), 24*time.Hour); err != nil {
		return response.ServerError(err)
	}
	// send slack notification
	if err = c.sendDepositCreatedSlackAlert(user, txn, business.CompanyName); err != nil {
		c.log.Debug("sendDepositCreatedSlackAlert error: %v", err)
	}

	return response.Success(constant.Success, c.getDepositResponse(depositRef, txn))
}

// getDepositResponse returns the deposit response
func (c *Core) getDepositResponse(depositReference string, txn *models.Transaction) *dtos.CreateDepositResponse {
	response := &dtos.CreateDepositResponse{
		DepositRef: depositReference,
	}

	if txn != nil {
		response.AccountName = txn.ToAccountName
		response.AccountNumber = txn.ToAccountNumber
		response.BankName = txn.ToBankName
		response.BankAddress = txn.ToBankAddress
		response.Currency = constants.Currency(txn.ToCurrency)
		response.Amount = txn.ToAmount.Float
		response.Network = txn.ToNetwork
		response.WalletAddress = txn.ToAddress
	}

	return response
}

func (c *Core) createDeposit(ctx context.Context, destination *dtos.TransactionEntity, data *dtos.CreateDepositDto, business *models.Business, provider constants.Provider) (*models.Transaction, error) {

	amountFloat := big.NewFloat(data.Amount)
	amount := models.BigFloat{Float: amountFloat}
	currency := destination.Currency

	// get fee
	fees, err := c.getTransactionFee(ctx, dtos.CalculateFeesDto{
		Currency:        constants.Currency(currency),
		TransactionType: destination.TransactionType,
		Amount:          data.Amount,
		Provider:        &provider,
	})
	if err != nil {
		return nil, err
	}
	settled := helpers.SubtractBigFloat(amount.Float, big.NewFloat(fees.Fee))
	settledAmount := models.BigFloat{Float: settled}

	// create new txn object
	reference := helpers.GenerateTransactionReference(8, destination.TransactionType.GetTag())
	// create transaction
	newTransaction := &models.Transaction{
		Id:              uuid.New(),
		BusinessId:      business.Id,
		Source:          destination.Source,
		SourceId:        destination.Id,
		Reference:       reference,
		Channel:         constants.TransactionChannelApp.ToString(),
		Mode:            constants.TransactionModeCredit.ToString(),
		TransactionType: destination.TransactionType.ToString(),
		Status:          constants.TransactionStatusPendingApproval.ToString(),
		FromAmount:      amount,
		FromCurrency:    currency,
		ToAmount:        settledAmount,
		ToCurrency:      currency,
		Fee:             fees.Fee,
		FeeCurrency:     currency,
		ToAccountName:   destination.AccountName,
		ToAccountNumber: destination.AccountNumber,
		ToBankName:      destination.BankName,
		ToNetwork:       destination.Network,
		FromNetwork:     destination.Network,
		ToAddress:       destination.WalletAddress,
	}
	return c.repo.CreateTransaction(ctx, newTransaction)

}

// processAnchorPaymentReceived processes the Anchor payment received event
func (c *Core) processAnchorPaymentReceived(ctx context.Context, event *banking.AnchorPaymentEventDto) *response.Response {
	return c.processAccountFunding(ctx, event.GetAccountFundingObject(), constants.ProviderAnchor) // anchor account funding
}

// processWemaPaymentReceived processes the Wema payment received event
func (c *Core) processWemaPaymentReceived(ctx context.Context, event *banking.WemaTransactionWebhookDto) *response.Response {
	return c.processAccountFunding(ctx, event.GetAccountFundingObject(), constants.ProviderWema) // Wema account funding
}

// processGlobusPaymentReceived processes the Globus payment received event
func (c *Core) processGlobusPaymentReceived(ctx context.Context, event *banking.GlobusTransactionWebhookDto) *response.Response {
	return c.processAccountFunding(ctx, event.GetAccountFundingObject(), constants.ProviderGlobus) // Globus account funding
}

// processAccountFunding processes account funding events from different providers
func (c *Core) processAccountFunding(ctx context.Context, data *banking.AccountFundingObject, provider constants.Provider) *response.Response {
	c.sendAccountFundingSlackAlert(ctx, data, provider.String())
	fmt.Println(data)
	// get account
	accountDetails, err := c.repo.GetAccountDetail(ctx, helpers.Map{"provider": provider, "virtual_account_id": data.AccountId})
	if err != nil {
		return response.ServerError(err)
	}

	account, err := c.repo.GetAccount(ctx, helpers.Map{"id": accountDetails.AccountId, "business_id": accountDetails.BusinessId})
	if err != nil {
		return response.ServerError(err)
	}
	// check transaction
	existingProcessorData, err := c.repo.GetProcessorData(ctx, helpers.Map{"processor": provider, "processor_ref": data.ProviderReference})
	if err != nil && err != message.ErrProcessorDataNotFound {
		return response.ServerError(err)
	}
	if existingProcessorData != nil {
		return response.BadRequest(message.ErrInvalidTransaction)
	}
	txnType := constants.TransactionTypeAccountFunding

	amountFloat := big.NewFloat(data.Amount)
	amount := models.BigFloat{Float: amountFloat}
	currency := data.Currency

	// get fee
	fees, err := c.getTransactionFee(ctx, dtos.CalculateFeesDto{
		Currency:        constants.Currency(currency),
		TransactionType: txnType,
		Amount:          data.Amount,
		Provider:        &provider,
	})
	if err != nil {
		return response.ServerError(err)
	}

	settled := helpers.SubtractBigFloat(amount.Float, big.NewFloat(fees.Fee))
	settledAmount := models.BigFloat{Float: settled}

	err = c.handleAccountDepositForInstantFXApprovalFlow(ctx, account, amount)
	if err == nil { // no error -- all completed successfully
		// we want to return since the account funding was for instant-fx transaction
		return response.Success(constant.Success, nil)
	}

	// there was an error; therefore, we log it, and go ahead to create the transaction for the deposit
	c.log.Debug("handleAccountDepositForInstantFX failed: %v", err)

	// create new txn object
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
		FromAmount:        settledAmount,
		FromCurrency:      currency,
		Fee:               fees.Fee,
		ToAmount:          settledAmount,
		ToCurrency:        currency,
		FeeCurrency:       currency,
		Narration:         &data.Narration,
		FromAccountName:   &data.FromAccountName,
		FromAccountNumber: &data.FromAccountNumber,
		FromBankName:      &data.FromBankName,
	}
	// build processor data
	processorData := &models.ProcessorData{
		Object:       "transaction",
		ObjectRef:    newTransaction.Id,
		Processor:    provider.String(),
		ProcessorRef: data.ProviderReference,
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
			Amount:  settledAmount,
			Balance: *glAccount.Balance,
		},
	}

	// crete transaction and processor data in a db transaction
	newTxn, err := c.repo.CreateTransactionWithProcessorData(ctx, newTransaction, processorData)
	if err != nil {
		return response.ServerError(err)
	}

	// debit gl account to credit balance
	_, err = c.CreditBalanceFromGl(ctx, account.BalanceId, newTransaction.Id, glSplit, settledAmount)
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

	// get current balance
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

	// assert that only supported crypto tokens are allowed
	if err = data.Token.IsCryptoAndSupported(&data.Network); err != nil {
		return response.BadRequest(err)
	}

	// get destination crypto wallet by wallet address and token
	destCryptoWallet, err := c.repo.GetCryptoWallet(ctx, helpers.Map{"wallet_address": data.WalletAddress, "display_symbol": data.Token.ToString(), "network": data.Network.String()})
	if err != nil {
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
	key := fmt.Sprintf("%s:%s:%s", constants.RedisKeySupportedCryptoAssetIds.ToString(), strings.ToLower(data.Token.ToString()), constants.ProviderFireblocks.String())
	assetDetails, err := c.fireblocksService.FindSupportedAsset(ctx, key, data.Token, constants.Network(sourceCryptoWallet.Network))
	if err != nil {
		return response.BadRequest(err)
	}

	// calculate fees on the fly
	internalFees, err := c.getTotalInternalTransactionFees(ctx, data.Token, data.Amount, constants.ProviderFireblocks, constants.TransactionTypeCryptoWalletToWallet)
	if err != nil {
		return response.ServerError(err)
	}

	// set destination
	destination := models.FireblocksTransactionDestination{
		Id:   destCryptoWallet.ProviderReference,
		Type: models.PeerTypeVaultAccount,
	}

	feesResponse, err := c.getCryptoWalletTransferFee(ctx, sourceCryptoWallet.ProviderReference, internalFees, assetDetails.LegacyId, data.Amount, data.Token, destination, constants.TransactionTypeCryptoWalletToWallet)
	if err != nil {
		return response.ServerError(err)
	}

	sourceBalance, err := c.findAndVerifyBalance(ctx, sourceCryptoWallet.BalanceId, 10)
	if err != nil {
		return response.ServerError(err)
	}

	// add amount + internal fee + network fee
	totalAmount := models.BigFloat{Float: helpers.CreateNewBigFloat(data.Amount)}
	feeAmount := models.BigFloat{Float: helpers.CreateNewBigFloat(feesResponse.Fee)}
	NetworkFeeAmount := models.BigFloat{Float: helpers.CreateNewBigFloat(feesResponse.NetworkFee)}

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

	narration := fmt.Sprintf("Wallet Transfer to %s - %s", destBusiness.Slug, data.Narration)

	// amount sent to provider will be - data.Amount
	amountBigFloat := models.BigFloat{Float: helpers.CreateNewBigFloat(data.Amount)}
	trxDestination := constants.TransactionSourceCryptoWallet
	// add total fees
	totalFees := feesResponse.Fee + feesResponse.NetworkFee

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
		Status:          constants.TransactionStatusPendingApproval.ToString(),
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
				Fee:      feesResponse.NetworkFee,
				Currency: feesResponse.Currency,
			},
			{
				Provider: constants.ProviderVaulta,
				Fee:      feesResponse.Fee,
				Currency: feesResponse.Currency,
			},
		}},
	}

	transaction, err := c.repo.CreateTransaction(ctx, &newDebitTxn)
	if err != nil {
		return response.ServerError(err)
	}

	// debit source wallet to lien
	if _, err = c.DebitBalanceToLien(ctx, sourceCryptoWallet.BalanceId, transaction, totalAmount); err != nil {
		return response.ServerError(err)
	}

	// send to fireblocks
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

	// create processor data
	processorData := &models.ProcessorData{
		Object:       "transaction",
		ObjectRef:    transaction.Id,
		Processor:    constants.ProviderFireblocks.String(),
		ProcessorRef: transactionResponse.Id,
	}
	processorData, err = c.repo.CreateProcessorData(ctx, processorData)
	if err != nil {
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
	if err = data.Token.IsCryptoAndSupported(&data.Network); err != nil {
		return response.BadRequest(err)
	}

	// get currency settings
	currencySetting, err := c.getSingleCurrencySetting(ctx, data.Token)
	if err != nil {
		return response.ServerError(err)
	}

	if data.Amount < currencySetting.Transactions.MaxPayoutAmount {
		return response.BadRequest(message.ErrInsufficientPayout)
	}

	// using the token and network, search if we have the crypto wallet already created for business
	sourceCryptoWallet, err := c.repo.GetCryptoWallet(ctx, helpers.Map{"business_id": sourceBusiness.Id, "display_symbol": data.Token.ToString(), "network": data.Network.String()})
	if err != nil {
		return response.ServerError(err)
	}

	// find asset details in supported assets, if not available, fail fast
	key := fmt.Sprintf("%s:%s:%s", constants.RedisKeySupportedCryptoAssetIds.ToString(), strings.ToLower(data.Token.ToString()), constants.ProviderFireblocks.String())
	assetDetails, err := c.fireblocksService.FindSupportedAsset(ctx, key, data.Token, data.Network)
	if err != nil {
		return response.BadRequest(err)
	}

	// get matching external wallet by id
	externalWallet, err := c.repo.GetExternalWallet(ctx, helpers.Map{"id": data.ExternalWalletId, "business_id": user.BusinessId, "currency": data.Token.ToString(), "network": data.Network.String()})
	if err != nil {
		return response.BadRequest(err)
	}

	// if externalWallet is not active, fail fast
	if externalWallet.Status != constants.ExternalWalletStatusActive.String() {
		return response.BadRequest(message.ErrExternalWalletNotActive)
	}
	var (
		feesResponse *dtos.CryptoTransactionFeeResponseDto
		txnType      = constants.TransactionTypeCryptoWalletPayout
	)

	// confirm also that one of the internal wallet addresses in our fireblocks workspace is not being used.
	// if used, set a flag on this external account to treat its transactions as wallet to wallet(internal)
	//TODO: we will remove this when all existing external wallets are updated to use the new wallet to wallet(internal) flow
	// change to: if externalWallet.IsInternalWallet != nil && *externalWallet.IsInternalWallet {}
	destination, destinationId, err := c.determineExternalWalletFireblocksTransferDestination(ctx, externalWallet)
	if err != nil {
		return response.ServerError(err)
	}

	if destination.Type == models.PeerTypeOneTimeAddress {
		txnType = constants.TransactionTypeCryptoWalletToWallet
	}

	token := data.Token
	inputAmount := data.Amount
	internalFees, err := c.getTotalInternalTransactionFees(ctx, token, inputAmount, constants.ProviderFireblocks, constants.TransactionTypeCryptoWalletToWallet)
	if err != nil {
		return response.ServerError(err)
	}

	feesResponse, err = c.getCryptoWalletTransferFee(ctx, sourceCryptoWallet.ProviderReference, internalFees, assetDetails.LegacyId, data.Amount, data.Token, *destination, txnType)
	if err != nil {
		return response.ServerError(err)
	}

	sourceBalance, err := c.findAndVerifyBalance(ctx, sourceCryptoWallet.BalanceId, 10)
	if err != nil {
		return response.ServerError(err)
	}

	// add amount + internal fee + network fee
	totalAmount := models.BigFloat{Float: helpers.CreateNewBigFloat(data.Amount)}
	feeAmount := models.BigFloat{Float: helpers.CreateNewBigFloat(feesResponse.Fee)}
	NetworkFeeAmount := models.BigFloat{Float: helpers.CreateNewBigFloat(feesResponse.NetworkFee)}

	totalAmount.Add(totalAmount.Float, feeAmount.Float)
	totalAmount.Add(totalAmount.Float, NetworkFeeAmount.Float)

	// let's ensure there is sufficient balance
	if sourceBalance.AvailableBalance.Float.Cmp(totalAmount.Float) == -1 {
		c.log.Debug("insufficient internal ledger balance: %s", sourceBalance.AvailableBalance.String())
		return response.BadRequest(message.ErrInsufficientBalance)
	}

	// generate unique reference id for external transaction
	externalTrxRef := helpers.GenerateTransactionReference(8, txnType.GetTag())

	narration := fmt.Sprintf("Wallet Transfer to %s - %s", externalWallet.Slug, data.Narration)

	// amount sent to provider will be - data.Amount
	amountBigFloat := models.BigFloat{Float: helpers.CreateNewBigFloat(data.Amount)}

	// add total fees
	totalFees := feesResponse.Fee + feesResponse.NetworkFee

	trxDestination := constants.TransactionSourceCryptoWallet

	// create a transaction record internally - the debit first
	network := data.Network.String()
	newDebitTxn := models.Transaction{
		BusinessId:      sourceBusiness.Id,
		Source:          constants.TransactionSourceCryptoWallet,
		SourceId:        sourceCryptoWallet.Id,
		Destination:     &trxDestination,
		DestinationId:   destinationId,
		Reference:       externalTrxRef,
		Channel:         constants.TransactionChannelApp.ToString(),
		Mode:            constants.TransactionModeDebit.ToString(),
		TransactionType: txnType.ToString(),
		Status:          constants.TransactionStatusPendingApproval.ToString(),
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
				Fee:      feesResponse.NetworkFee,
				Currency: feesResponse.Currency,
			},
			{
				Provider: constants.ProviderVaulta,
				Fee:      feesResponse.Fee,
				Currency: feesResponse.Currency,
			},
		}},
	}

	transaction, err := c.repo.CreateTransaction(ctx, &newDebitTxn)
	if err != nil {
		return response.ServerError(err)
	}

	// debit source wallet to lien
	if _, err = c.DebitBalanceToLien(ctx, sourceCryptoWallet.BalanceId, transaction, totalAmount); err != nil {
		return response.ServerError(err)
	}

	// // send to fireblocks
	// transactionResponse, err := c.fireblocksService.TransferFundsFromVaultToVaultAccount(ctx, models.CreateVaultTransactionRequest{
	// 	AssetID: assetDetails.LegacyId,
	// 	Amount:  amountBigFloat.String(),
	// 	Source: models.TransactionSource{
	// 		Id:   sourceCryptoWallet.ProviderReference,
	// 		Type: models.PeerTypeVaultAccount,
	// 	},
	// 	Destination:  *destination,
	// 	Note:         narration,
	// 	ExternalTxId: &externalTrxRef,
	// }, uuid.NewString())
	// if err != nil {
	// 	return response.ServerError(err)
	// }

	// // create processor data
	// processorData := &models.ProcessorData{
	// 	Object:       "transaction",
	// 	ObjectRef:    transaction.Id,
	// 	Processor:    constants.ProviderFireblocks.String(),
	// 	ProcessorRef: transactionResponse.Id,
	// }
	// processorData, err = c.repo.CreateProcessorData(ctx, processorData)
	// if err != nil {
	// 	return response.ServerError(err)
	// }

	// create txn history data
	changeHistory := &models.ChangeHistory{
		BusinessId:  sourceBusiness.Id,
		ObjectRef:   "transaction",
		ObjectId:    transaction.Id,
		Status:      constants.HistoryStatusStarted.ToString(),
		Comment:     helpers.PointerString(constant.TransactionSubmittedForApproval),
		SubmittedBy: fmt.Sprintf("%s %s", user.FirstName, user.LastName),
	}

	_, err = c.repo.CreateChangeHistory(ctx, changeHistory)
	if err != nil {
		c.log.Debug(">>>>> Error creating change history ; %v", err)
	}

	// upload invoice if provided
	if data.Invoice != nil {
		if err = c.handleTransactionInvoiceUpload(ctx, sourceBusiness, transaction, data.Invoice); err != nil {
			return response.ServerError(err)
		}
	}

	if err = c.sendCryptoPayoutRequestSlackAlert(user, transaction, sourceBusiness.CompanyName); err != nil {
		c.log.Debug(">>>>> ERROR SENDING ACCOUNT REQUEST ALERT: %v", err)
	}

	// add to audit log
	if err = c.logCryptoWalletTransactionCreated(ctx, user, data, sourceCryptoWallet.Id, source); err != nil {
		c.log.Debug(">>>>> ERROR ADDING CRYPTO WALLET TRANSACTION CREATED ACTION TO AUDIT LOG: %v", err)
	}
	return response.Success(constants.CryptoWalletTransactionSuccessfullyCreated, transaction)
}

//func (c *Core) handleAccountDepositForInstantFX(ctx context.Context, amount models.BigFloat) *response.Response {
//	existingTransaction, err := c.repo.GetTransaction(ctx, helpers.Map{"from_amount": amount, "transaction_type": constants.TransactionTypeDepositInstantFX.ToString(), "status": constants.TransactionStatusPending.ToString()})
//	if err != nil {
//		return response.ServerError(err)
//	}
//	// !!! TODO: re-enable this when exchange rate lock is decided
//	/*if existingTransaction.ExpiresAt.Sub(time.Now().UTC()) < 0 {
//		c.log.Debug("transaction has expired")
//		return response.BadRequest(message.ErrExchangeRateExpired)
//	}*/
//
//	// get external wallet by id
//	externalWallet, err := c.repo.GetExternalWallet(ctx, helpers.Map{"id": existingTransaction.DestinationId})
//	if err != nil {
//		return response.BadRequest(err)
//	}
//
//	// if externalWallet is not active, fail fast
//	if externalWallet.Status != constants.ExternalWalletStatusActive.String() {
//		return response.BadRequest(message.ErrExternalWalletNotActive)
//	}
//
//	fireblocksProviderReference := c.Config.FireblocksVaultaProviderReference
//
//	resp := c.validateFireblocksBalance(ctx, fireblocksProviderReference, *externalWallet.AssetId, existingTransaction.ToAmount)
//	if resp != nil && resp.Error != nil {
//		return resp
//	}
//	// set destination
//	destination := models.FireblocksTransactionDestination{
//		Type:           models.PeerTypeOneTimeAddress,
//		OneTimeAddress: &models.TransactionOneTimeAddress{Address: externalWallet.WalletAddress},
//	}
//
//	// send the credit transaction to fireblocks
//	transactionResponse, err := c.fireblocksService.TransferFundsFromVaultToVaultAccount(ctx, models.CreateVaultTransactionRequest{
//		AssetID: *externalWallet.AssetId,
//		Amount:  existingTransaction.ToAmount.String(),
//		Source: models.TransactionSource{
//			Id:   fireblocksProviderReference,
//			Type: models.PeerTypeVaultAccount,
//		},
//		Destination:  destination,
//		Note:         *existingTransaction.Narration,
//		ExternalTxId: &existingTransaction.Reference,
//	}, uuid.NewString())
//	if err != nil {
//		return response.ServerError(err)
//	}
//
//	processorData := &models.ProcessorData{
//		Object:       "transaction",
//		ObjectRef:    existingTransaction.Id,
//		Processor:    constants.ProviderFireblocks.String(),
//		ProcessorRef: transactionResponse.Id,
//	}
//
//	_, err = c.repo.CreateProcessorData(ctx, processorData)
//	if err != nil {
//		return response.ServerError(message.ErrSomethingWentWrong)
//	}
//
//	// !!! TODO: have conversation with Tunde
//	/*	// debit source wallet to lien
//		if _, err = c.DebitBalanceToLien(ctx, fireblocksSourceBalance.Id, existingTransaction, existingTransaction.ToAmount); err != nil {
//			return response.ServerError(err)
//		}*/
//
//	// TODO: do we need to add log?
//	return response.Success(constant.Success, nil)
//
//}

func (c *Core) handleAccountDepositForInstantFXApprovalFlow(ctx context.Context, account *models.Account, amount models.BigFloat) error {
	existingTransaction, err := c.repo.GetTransaction(ctx, helpers.Map{"from_amount": amount, "transaction_type": constants.TransactionTypeDepositInstantFX.ToString(), "status": constants.TransactionStatusAwaitingDeposit.ToString()})
	if err != nil {
		return err
	}

	// check if transaction has expired
	if existingTransaction.ExpiresAt.Sub(time.Now().UTC()) < 0 {
		c.log.Debug("transaction has expired")

		// set transaction status to failed
		failureReason := message.ErrTransactionExpired
		err = c.repo.UpdateTransactionByID(ctx, existingTransaction.Id, &models.Transaction{Status: constants.TransactionStatusFailed.ToString(), FailureReason: helpers.PointerString(failureReason.Error())})
		if err != nil {
			return err
		}
		// send notification to business
		if err = c.sendInstantFXTransactionNotification(ctx, existingTransaction, account.BalanceId, constant.NotificationTemplateInstantFXTransactionFailed); err != nil {
			c.log.Debug("unable to send instant fx transaction notification: ", err)
		}
		return message.ErrTransactionExpired
	}

	// debit account balance to lien
	if _, err = c.DebitBalanceToLien(ctx, account.Balance.Id, existingTransaction, amount); err != nil {
		c.log.Error("debit balance to lien error: %v", err)
		return err
	}

	// update transaction to pending approval
	existingTransaction.Status = constants.TransactionStatusPendingApproval.ToString()
	err = c.repo.UpdateTransactionByID(ctx, existingTransaction.Id, existingTransaction)
	if err != nil {
		c.log.Error("update transaction error: %v", err)
	}
	// clear receipt cache
	if err = c.clearReceiptCache(ctx, existingTransaction.BusinessId, existingTransaction.Reference); err != nil {
		c.log.Debug(">>> handleAccountDepositForInstantFXApprovalFlow : Clear Receipt Cache Error :%v", err)
	}
	// !!! TODO: send slack notification

	return nil

}

func (c *Core) SwapCurrency(ctx context.Context, data *dtos.CurrencySwapDto, user *models.User, source *models.AuditSource) *response.Response {
	// verify 2fa first
	verify2FAResult := c.Verify2FA(ctx, user, &dtos.Confirm2FADto{Code: data.TwoFACode}, source)
	if verify2FAResult.Error != nil {
		c.log.Debug("verify 2fa failed: %v", verify2FAResult.Error)
		return verify2FAResult
	}

	// get business
	// check if business id exists on record
	business, err := c.repo.GetBusiness(ctx, helpers.Map{"id": user.BusinessId})
	if err != nil {
		return response.ServerError(err)
	}
	// confirm that business has been activated
	if business.Status != constants.BusinessStatusActive.ToString() {
		return response.BadRequest(message.ErrBusinessNotActive)
	}

	sourceEntity, err := c.getTransactionEntity(ctx, data.Source.ToString(), data.SourceId, user.BusinessId)
	if err != nil {
		return response.ServerError(err)
	}

	// ensure from and source currency matches
	if sourceEntity.Currency != data.FromCurrency.ToString() {
		return response.BadRequest(message.ErrInvalidCurrency(data.FromCurrency.ToString()))
	}
	// check source ledger balance with fromAmount
	// check for insufficient balance
	fromAmount := models.BigFloat{Float: big.NewFloat(data.FromAmount)}

	// let's ensure there is sufficient balance
	if sourceEntity.Balance.AvailableBalance.Float.Cmp(fromAmount.Float) == -1 {
		c.log.Debug("insufficient internal ledger balance: %s", sourceEntity.Balance.AvailableBalance.String())
		return response.BadRequest(message.ErrInsufficientBalance)
	}

	// get exchange rate
	toAmount, exchangeRate, err := c.getToAmountFromRate(ctx, fromAmount.Float, data.FromCurrency, data.ToCurrency)
	if err != nil {
		return response.ServerError(err)
	}
	destinationEntity, err := c.getTransactionEntity(ctx, data.Destination.ToString(), data.DestinationId, user.BusinessId)
	if err != nil {
		return response.ServerError(err)
	}

	// ensure from and source currency matches
	if destinationEntity.Currency != data.ToCurrency.ToString() {
		return response.BadRequest(message.ErrInvalidCurrency(data.ToCurrency.ToString()))
	}

	if sourceEntity.Currency == data.ToCurrency.ToString() {
		return response.BadRequest(message.ErrInvalidCurrency(data.ToCurrency.ToString()))
	}

	numericToAmount := models.BigFloat{Float: toAmount}

	// create debit txn on source
	txnType := constants.TransactionTypeCurrencySwap
	reference := helpers.GenerateTransactionReference(8, txnType.GetTag())
	// create debit transaction object
	newDebitTxn := &models.Transaction{
		BusinessId:  business.Id,
		Source:      sourceEntity.Source,
		SourceId:    data.SourceId,
		FromNetwork: sourceEntity.Network,
		FromAddress: sourceEntity.WalletAddress,
		// destination entity
		Destination:   &destinationEntity.Source,
		DestinationId: &destinationEntity.Id,
		ToNetwork:     destinationEntity.Network,
		ToAddress:     destinationEntity.WalletAddress,

		// from account details
		FromAccountName:   sourceEntity.AccountName,
		FromAccountNumber: sourceEntity.AccountNumber,
		FromBankName:      sourceEntity.BankName,
		FromBankAddress:   sourceEntity.BankAddress,

		// to account details
		ToAccountName:   destinationEntity.AccountName,
		ToAccountNumber: destinationEntity.AccountNumber,
		ToBankName:      destinationEntity.BankName,
		ToBankAddress:   destinationEntity.BankAddress,

		Reference:       reference,
		Channel:         constants.TransactionChannelApp.ToString(),
		Mode:            constants.TransactionModeDebit.ToString(),
		TransactionType: txnType.ToString(),
		Status:          constants.TransactionStatusPending.ToString(),

		FromAmount:   fromAmount,
		FromCurrency: data.FromCurrency.ToString(),
		ToAmount:     numericToAmount,
		ToCurrency:   data.ToCurrency.ToString(),
		FeeCurrency:  data.FromCurrency.ToString(), // !!! TODO Cater for fees properly
		Narration:    &data.Narration,
		AgreedRate:   &exchangeRate.SystemRate,
		SystemRateId: &exchangeRate.Id,
		RateCurrency: &exchangeRate.RateCurrency,
	}
	// create debit transaction
	txn, err := c.repo.CreateTransaction(ctx, newDebitTxn)
	if err != nil {
		return response.ServerError(err)
	}
	// debit source balance to destination balance
	creditTxnId := uuid.New()
	if _, err = c.BalanceToBalanceTransfer(ctx, txn, creditTxnId, sourceEntity.Balance.Id, destinationEntity.Balance.Id, fromAmount); err != nil {
		if err = c.repo.UpdateTransactionByID(ctx, txn.Id, &models.Transaction{
			Status:        constants.TransactionStatusFailed.ToString(),
			CompletedAt:   helpers.ToTimePointer(time.Now().UTC()),
			FailureReason: helpers.PointerString(err.Error()),
		}); err != nil {
			return response.ServerError(err)
		}
		// clear receipt cache
		if err = c.clearReceiptCache(ctx, txn.BusinessId, txn.Reference); err != nil {
			c.log.Debug(">>> SwapCurrency: Clear Receipt Cache Error :%v", err)
		}
		return response.ServerError(err)
	}
	// mark debit as successful
	if err = c.repo.UpdateTransactionByID(ctx, txn.Id, &models.Transaction{Status: constants.TransactionStatusSuccess.ToString(), CompletedAt: helpers.ToTimePointer(time.Now().UTC())}); err != nil {
		return response.ServerError(err)
	}
	// clear receipt cache
	if err = c.clearReceiptCache(ctx, txn.BusinessId, txn.Reference); err != nil {
		c.log.Debug(">>> SwapCurrency:Success : Clear Receipt Cache Error :%v", err)
	}
	// create credit txn on destination object
	if err = c.createSwapCreditTransaction(ctx, txn, creditTxnId); err != nil {
		return response.ServerError(err)
	}
	// send notification to user
	if err = c.sendSwapCurrencyNotification(ctx, business, txn, sourceEntity, destinationEntity, exchangeRate); err != nil {
		c.log.Debug(">>>>>> sendSwapCurrencyNotification error : %v ", err)
	}

	// send swap slack alert
	if err = c.sendCurrencySwapSlackAlert(user, txn, business.CompanyName); err != nil {
		c.log.Debug(">>>>> ERROR SENDING CURRENCY SWAP ALERT: %v", err)
	}
	return response.Success(constant.CurrencySwapCompleted, nil)
}

func (c *Core) sendSwapCurrencyNotification(ctx context.Context, business *models.Business, txn *models.Transaction, sourceEntity, destinationEntity *dtos.TransactionEntity, exchangeRate *models.SystemRate) error {
	// !!! TODO Cater for fee
	sourceBalance, err := c.repo.GetBalanceById(ctx, sourceEntity.Balance.Id)
	if err != nil {
		return err
	}
	destinationBalance, err := c.repo.GetBalanceById(ctx, destinationEntity.Balance.Id)
	if err != nil {
		return err
	}
	content := helpers.Map{
		"fromAmount":         helpers.FormatMoney(txn.FromCurrency, txn.FromAmount.Float, constants.Currency(txn.FromCurrency).HasMinor()),
		"toAmount":           helpers.FormatMoney(txn.ToCurrency, txn.ToAmount.Float, constants.Currency(txn.ToCurrency).HasMinor()),
		"fee":                helpers.FormatMoney(txn.FeeCurrency, big.NewFloat(txn.Fee), constants.Currency(txn.FeeCurrency).HasMinor()),
		"type":               constants.TransactionType(txn.TransactionType).GetMappedString(),
		"mode":               txn.Mode,
		"name":               business.CompanyName,
		"narration":          txn.Narration,
		"reference":          txn.Reference,
		"fromCurrency":       txn.FromCurrency,
		"toCurrency":         txn.ToCurrency,
		"exchangeRate":       helpers.FormatMoney(exchangeRate.RateCurrency, big.NewFloat(exchangeRate.SystemRate), constants.Currency(exchangeRate.RateCurrency).HasMinor()),
		"sourceBalance":      helpers.FormatMoney(txn.FromCurrency, sourceBalance.AvailableBalance.Float, constants.Currency(txn.FromCurrency).HasMinor()),
		"destinationBalance": helpers.FormatMoney(txn.ToCurrency, destinationBalance.AvailableBalance.Float, constants.Currency(txn.ToCurrency).HasMinor()),
		"subject":            fmt.Sprintf("%s -> %s Swap Transaction Completed", txn.FromCurrency, txn.ToCurrency),
		"date":               helpers.FormatTime(txn.CreatedAt, "Africa/Lagos"),
	}
	user := &models.NotificationUser{
		Email: business.Email,
	}

	return c.SendNotification(ctx, user, constant.NotificationTemplateTransactionSwapCurrency, content)
}

func (c *Core) createSwapCreditTransaction(ctx context.Context, txn *models.Transaction, creditTxnId uuid.UUID) error {
	// create debit txn on source
	txnType := constants.TransactionTypeCurrencySwap
	reference := helpers.GenerateTransactionReference(8, txnType.GetTag())
	// create debit transaction object
	newCreditTxn := &models.Transaction{
		Id:          creditTxnId,
		BusinessId:  txn.BusinessId,
		Source:      *txn.Destination,
		SourceId:    *txn.DestinationId,
		FromNetwork: txn.FromNetwork,
		// destination entity
		ToNetwork: txn.ToNetwork,
		ToAddress: txn.ToAddress,

		// from account details
		FromAccountName:   txn.FromAccountName,
		FromAccountNumber: txn.FromAccountNumber,
		FromBankName:      txn.FromBankName,
		FromBankAddress:   txn.FromBankAddress,

		// to account details
		ToAccountName:   txn.ToAccountName,
		ToAccountNumber: txn.ToAccountNumber,
		ToBankName:      txn.ToBankName,
		ToBankAddress:   txn.ToBankAddress,

		Reference:       reference,
		Channel:         constants.TransactionChannelApp.ToString(),
		Mode:            constants.TransactionModeCredit.ToString(),
		TransactionType: txnType.ToString(),
		Status:          constants.TransactionStatusSuccess.ToString(),

		FromAmount:   txn.FromAmount,
		FromCurrency: txn.FromCurrency,
		ToAmount:     txn.ToAmount,
		ToCurrency:   txn.ToCurrency,
		FeeCurrency:  txn.FromCurrency, // !!! TODO Cater for fees properly
		Narration:    txn.Narration,
		AgreedRate:   txn.AgreedRate,
		SystemRateId: txn.SystemRateId,
		RateCurrency: txn.RateCurrency,

		CompletedAt: helpers.ToTimePointer(time.Now().UTC()),
	}
	// create debit transaction
	_, err := c.repo.CreateTransaction(ctx, newCreditTxn)
	return err
}

func (c *Core) getToAmountFromRate(ctx context.Context, fromAmount *big.Float, fromCurrency, toCurrency constants.Currency) (*big.Float, *models.SystemRate, error) {
	// get exchange rate
	currentRate, err := c.repo.GetLatestExchangeRate(ctx, helpers.Map{"from_currency": fromCurrency, "to_currency": toCurrency})
	if err != nil {
		return nil, nil, err
	}
	conversionRateDto := &converterservice.ConversionRateDto{
		Currency: currentRate.RateCurrency,
		Rate:     currentRate.SystemRate,
	}
	toAmount := converterservice.CalculateConversionAmount(conversionRateDto, fromAmount, constants.Currency(fromCurrency), constants.Currency(toCurrency))

	return toAmount, currentRate, nil
}

func (c *Core) getTransactionEntity(ctx context.Context, entity string, entityId, businessId uuid.UUID) (*dtos.TransactionEntity, error) {
	var entityDto dtos.TransactionEntity

	if entity == constants.TransactionSourceAccount.ToString() {
		account, err := c.repo.GetAccount(ctx, helpers.Map{"id": entityId, "business_id": businessId})
		if err != nil {
			return nil, err
		}
		entityDto.Id = account.Id
		entityDto.Source = constants.TransactionSourceAccount
		entityDto.Balance = account.Balance
		entityDto.Currency = account.Currency
		entityDto.TransactionType = constants.TransactionTypeAccountFunding

		if account.DefaultAccountDetails != nil {
			accountDetails := account.DefaultAccountDetails

			entityDto.AccountName = accountDetails.AccountName
			entityDto.AccountNumber = accountDetails.AccountNumber
			entityDto.BankName = accountDetails.BankName
			entityDto.BankAddress = accountDetails.BankAddress
		} else {
			accountDetails, err := c.getVaultaAccountDetails(constants.Currency(account.Currency), constants.ProviderAnchor)
			if err != nil {
				return nil, err
			}
			entityDto.AccountName = accountDetails.AccountName
			entityDto.AccountNumber = accountDetails.AccountNumber
			entityDto.BankName = accountDetails.BankName
			entityDto.BankAddress = accountDetails.BankAddress
		}
	}

	if entity == constants.TransactionSourceCryptoWallet.ToString() {
		wallet, err := c.repo.GetCryptoWallet(ctx, helpers.Map{"id": entityId, "business_id": businessId})
		if err != nil {
			return nil, err
		}
		entityDto.TransactionType = constants.TransactionTypeCryptoWalletFunding

		entityDto.Id = wallet.Id
		entityDto.Source = constants.TransactionSourceCryptoWallet
		entityDto.WalletAddress = &wallet.WalletAddress
		entityDto.Balance = wallet.Balance
		entityDto.Currency = wallet.DisplaySymbol
		entityDto.Network = &wallet.Network
	}

	return &entityDto, nil
}

func getProviderForCurrency(currency constants.Currency) constants.Provider {
	switch currency {
	case constants.CurrencyNGN:
		return constants.ProviderAnchor
	case constants.CurrencyUSDC, constants.CurrencyUSDT:
		return constants.ProviderFireblocks
	default:
		return constants.ProviderVaulta
	}
}
