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
	c.sendAccountFundingSlackAlert(ctx, &data, provider)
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

	result := c.handleAccountDepositForInstantFXApprovalFlow(ctx, account, amount)
	if result.Error == nil { // no error -- all completed successfully
		// we want to return since the account funding was for instant-fx transaction
		return result
	}

	// there was an error; therefore, we log it, and go ahead to create the transaction for the deposit
	c.log.Debug("handleAccountDepositForInstantFX failed: %v", result.Error)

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
	assetDetails, err := c.findSupportedAsset(ctx, data.Token.ToString(), sourceCryptoWallet.Network)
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
	feesResponse := c.getCryptoWalletToWalletTransferFee(ctx, sourceCryptoWallet.ProviderReference, internalFees, assetDetails.LegacyId, data.Amount, destination)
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
	if err = data.Token.IsCryptoAndSupported(&data.Network); err != nil {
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
	externalWallet, err := c.repo.GetExternalWallet(ctx, helpers.Map{"id": data.ExternalWalletId, "business_id": user.BusinessId, "currency": data.Token.ToString(), "network": data.Network.String()})
	if err != nil {
		return response.BadRequest(err)
	}

	// if externalWallet is not active, fail fast
	if externalWallet.Status != constants.ExternalWalletStatusActive.String() {
		return response.BadRequest(message.ErrExternalWalletNotActive)
	}

	// confirm also that one of the internal wallet addresses in our fireblocks workspace is not being used.
	// if used, set a flag on this external account to treat its transactions as wallet to wallet(internal)
	//TODO: we will remove this when all existing external wallets are updated to use the new wallet to wallet(internal) flow
	// change to: if externalWallet.IsInternalWallet != nil && *externalWallet.IsInternalWallet {}
	isInternal, _ := c.IsInternalWalletAddress(ctx, externalWallet.WalletAddress)

	destination, destinationId, err := c.determineExternalWalletFireblocksTransferDestination(ctx, isInternal, data.Token, data.Network, externalWallet.WalletAddress)
	if err != nil {
		return response.ServerError(err)
	}

	var (
		feesResponse *response.Response
		txnType      = constants.TransactionTypeCryptoWalletPayout
	)

	token := data.Token
	inputAmount := data.Amount
	internalFees, err := c.getTotalInternalTransactionFees(ctx, token, inputAmount, constants.ProviderFireblocks, constants.TransactionTypeCryptoWalletToWallet)
	if err != nil {
		return response.ServerError(err)
	}
	if !isInternal {
		// calculate fees on the fly
		feesResponse = c.getCryptoWalletToExternalWalletTransferFee(ctx, sourceCryptoWallet.ProviderReference, internalFees, assetDetails.LegacyId, data.Amount, *destination)
		if feesResponse.Error != nil {
			return response.ServerError(feesResponse.Error)
		}

		// set destination
		destinationId = &externalWallet.Id
	} else {
		// calculate fees on the fly - the destination has been identified as internal
		// get destination crypto wallet by wallet address and token
		feesResponse = c.getCryptoWalletToWalletTransferFee(ctx, sourceCryptoWallet.ProviderReference, internalFees, assetDetails.LegacyId, data.Amount, *destination)
		if feesResponse.Error != nil {
			return response.ServerError(feesResponse.Error)
		}
		txnType = constants.TransactionTypeCryptoWalletToWallet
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
	externalTrxRef := helpers.GenerateTransactionReference(8, txnType.GetTag())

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
		Destination:  *destination,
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
		DestinationId:   destinationId,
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

func (c *Core) handleAccountDepositForInstantFXApprovalFlow(ctx context.Context, account *models.Account, amount models.BigFloat) *response.Response {
	existingTransaction, err := c.repo.GetTransaction(ctx, helpers.Map{"from_amount": amount, "transaction_type": constants.TransactionTypeDepositInstantFX.ToString(), "status": constants.TransactionStatusAwaitingDeposit.ToString()})
	if err != nil {
		return response.ServerError(err)
	}
	// !!! TODO: re-enable this when exchange rate lock is decided
	/*if existingTransaction.ExpiresAt.Sub(time.Now().UTC()) < 0 {
		c.log.Debug("transaction has expired")
		return response.BadRequest(message.ErrExchangeRateExpired)
	}*/

	// debit account balance to lien
	if _, err = c.DebitBalanceToLien(ctx, account.Balance.Id, existingTransaction, amount); err != nil {
		c.log.Error("debit balance to lien error: %v", err)
		return response.ServerError(err)
	}

	// update transaction to pending approval
	existingTransaction.Status = constants.TransactionStatusPendingApproval.ToString()
	err = c.repo.UpdateTransactionByID(ctx, existingTransaction.Id, existingTransaction)
	if err != nil {
		c.log.Error("update transaction error: %v", err)
	}

	// !!! TODO: send slack notification

	return response.Success(constant.Success, nil)

}

func (c *Core) getInstantFXEntity(ctx context.Context, data *dtos.InstantFXDto, user *models.User) (*dtos.InstantFXEntityDto, error) {
	var entityDto dtos.InstantFXEntityDto
	switch data.Source {
	case constants.TransactionSourceAccount:
		// get source account details matching the fromCurrency
		account, err := c.repo.GetAccount(ctx, helpers.Map{"id": data.SourceId, "business_id": user.BusinessId, "currency": data.FromCurrency.ToString()})
		if err != nil {
			c.log.Debug("get account failed: %v", err)
			return nil, err
		}
		err = c.validateSourceAccount(account, data.FromCurrency.ToString())
		if err != nil {
			return nil, err
		}

		entityDto.Source.Id = account.Id
		entityDto.Source.Source = constants.TransactionSourceAccount
		entityDto.Source.Balance = account.Balance
		entityDto.Source.Currency = account.Currency
		provider := constants.Provider(account.DefaultAccountDetails.Provider)
		entityDto.Source.Provider = &provider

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
		provider := constants.Provider(cryptoWallet.Provider)
		entityDto.Source.Provider = &provider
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

		entityDto.Destination.Id = beneficiary.Id
		entityDto.Destination.Source = constants.TransactionSourceAccount
		entityDto.Destination.Currency = beneficiary.Currency
		entityDto.Destination.AccountName = &beneficiary.AccountName
		entityDto.Destination.AccountNumber = &beneficiary.AccountNumber
		entityDto.Destination.BankName = &beneficiary.BankName
		entityDto.Destination.BankAddress = beneficiary.BankAddress
		entityDto.Destination.RoutingNumber = beneficiary.RoutingNumber
		entityDto.Destination.SwiftCode = beneficiary.SwiftCode
		entityDto.Destination.BankCode = beneficiary.BankCode
		entityDto.Destination.SortCode = beneficiary.SortCode
		entityDto.Destination.PaymentMethod = &beneficiary.PaymentMethod

		provider := constants.ProviderAnchor // TODO: Update this when we integrate multiple partners based on currency or default provider for business
		entityDto.Destination.Provider = &provider
		entityDto.Destination.NarrationSlug = helpers.PointerString(helpers.FromSlug(beneficiary.AccountName))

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
		entityDto.Destination.NarrationSlug = &externalWallet.Slug
		provider := constants.Provider(externalWallet.Provider)
		entityDto.Destination.Provider = &provider
	default:
		return nil, message.ErrInvalidInstantFXDestination(data.Destination.ToString())
	}
	return &entityDto, nil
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

	sourceEntity, err := c.getSwapEntity(ctx, data.Source.ToString(), data.SourceId, user.BusinessId)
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
	destinationEntity, err := c.getSwapEntity(ctx, data.Destination.ToString(), data.DestinationId, user.BusinessId)
	if err != nil {
		return response.ServerError(err)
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
		// destination entity
		Destination:   &destinationEntity.Source,
		DestinationId: &destinationEntity.Id,
		ToNetwork:     destinationEntity.Network,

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
		FeeCurrency:  data.ToCurrency.ToString(), // !!! TODO Cater for fees properly
		Narration:    &data.Narration,
		AgreedRate:   &exchangeRate.SystemRate,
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
		return response.ServerError(err)
	}
	// mark debit as successful
	if err = c.repo.UpdateTransactionByID(ctx, txn.Id, &models.Transaction{Status: constants.TransactionStatusSuccess.ToString(), CompletedAt: helpers.ToTimePointer(time.Now().UTC())}); err != nil {
		return response.ServerError(err)
	}
	// create credit txn on destination object
	if err = c.createSwapCreditTransaction(ctx, txn, creditTxnId); err != nil {
		return response.ServerError(err)
	}
	// send notification to user
	if err = c.sendSwapCurrencyNotification(ctx, business, txn, sourceEntity, destinationEntity, exchangeRate); err != nil {
		c.log.Debug(">>>>>> sendSwapCurrencyNotification error : %v ", err)
	}
	return response.Success(constant.CurrencySwapCompleted, nil)
}

func (c *Core) sendSwapCurrencyNotification(ctx context.Context, business *models.Business, txn *models.Transaction, sourceEntity, destinationEntity *dtos.SwapEntity, exchangeRate *models.SystemRate) error {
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
		"fromAmount":   helpers.FormatMoney(txn.FromCurrency, txn.FromAmount.Float, constants.Currency(txn.FromCurrency).HasMinor()),
		"toAmount":     helpers.FormatMoney(txn.ToCurrency, txn.ToAmount.Float, constants.Currency(txn.ToCurrency).HasMinor()),
		"fee":          helpers.FormatMoney(txn.FeeCurrency, big.NewFloat(txn.Fee), constants.Currency(txn.FeeCurrency).HasMinor()),
		"type":         helpers.FormatTransactionType(txn.TransactionType),
		"mode":         txn.Mode,
		"name":         business.CompanyName,
		"narration":    txn.Narration,
		"reference":    txn.Reference,
		"fromCurrency": txn.FromCurrency,
		"toCurrency":   txn.ToCurrency,
		"exchangeRate": helpers.FormatMoney(exchangeRate.RateCurrency, big.NewFloat(exchangeRate.SystemRate), constants.Currency(exchangeRate.RateCurrency).HasMinor()),
		// "accountName":        txn.FromAccountName,
		// "accountNumber":      txn.FromAccountNumber,
		// "bankName":           txn.FromBankName,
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
		FeeCurrency:  txn.ToCurrency, // !!! TODO Cater for fees properly
		Narration:    txn.Narration,
		AgreedRate:   txn.AgreedRate,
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
	var toAmount *big.Float
	exchangeRate := big.NewFloat(currentRate.SystemRate)
	// create toAmount based on exchange rate
	if fromCurrency.ToString() == currentRate.RateCurrency {
		toAmount = helpers.DivideBigFloat(fromAmount, exchangeRate)
	}
	if toCurrency.ToString() == currentRate.RateCurrency {
		//toAmount = float64(fromAmount) * exchangeRate
		toAmount = helpers.MultiplyBigFloat(fromAmount, exchangeRate)
	}

	return toAmount, currentRate, nil
}

func (c *Core) getSwapEntity(ctx context.Context, entity string, entityId, businessId uuid.UUID) (*dtos.SwapEntity, error) {
	var entityDto dtos.SwapEntity

	if entity == constants.TransactionSourceAccount.ToString() {
		account, err := c.repo.GetAccount(ctx, helpers.Map{"id": entityId, "business_id": businessId})
		if err != nil {
			return nil, err
		}
		entityDto.Id = account.Id
		entityDto.Source = constants.TransactionSourceAccount
		entityDto.Balance = account.Balance
		entityDto.Currency = account.Currency

		if account.DefaultAccountDetails != nil {
			accountDetails := account.DefaultAccountDetails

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

		entityDto.Id = wallet.Id
		entityDto.Source = constants.TransactionSourceCryptoWallet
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
