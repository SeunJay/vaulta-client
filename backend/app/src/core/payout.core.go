package core

import (
	"context"
	"fmt"
	"math/big"
	"mime/multipart"
	"strings"
	"time"

	"backend.app/src/common/constant"
	"backend.app/src/common/message"
	"backend.app/src/dtos"
	"backend.app/src/services/upload"
	"github.com/Vaulta-Inc/go-internals/common/constants"
	"github.com/Vaulta-Inc/go-internals/integrations/banking"
	"github.com/google/uuid"

	"github.com/Vaulta-Inc/go-internals/common/helpers"
	"github.com/Vaulta-Inc/go-internals/models"
	"github.com/Vaulta-Inc/go-internals/response"
)

// SendSinglePayout method used to complete single payout to an account of same currency
func (c *Core) SendSinglePayout(ctx context.Context, data *dtos.SinglePayOutDto, user *models.User, source *models.AuditSource) *response.Response {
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

	// get account
	account, err := c.repo.GetAccount(ctx, helpers.Map{"id": data.AccountId, "business_id": user.BusinessId})
	if err != nil {
		return response.ServerError(err)
	}
	// validate account
	if err = account.ValidateAccountForPayout(); err != nil {
		return response.ServerError(err)
	}

	// get currency settings
	currencySetting, err := c.getSingleCurrencySetting(ctx, constants.Currency(account.Currency))
	if err != nil {
		return response.ServerError(err)
	}

	if data.Amount < currencySetting.Transactions.MinPayoutAmount {
		return response.BadRequest(message.ErrInsufficientPayout)
	}

	// get ledger balance
	accountBalance, err := c.findAndVerifyBalance(ctx, account.BalanceId, 10)
	if err != nil {
		return response.ServerError(err)
	}

	// check for insufficient balance
	numericAmount := models.BigFloat{Float: big.NewFloat(data.Amount)}
	// get transaction type
	txnType := constants.TransactionTypeAccountPayout

	// get beneficiary
	beneficiary, err := c.repo.GetBeneficiary(ctx, helpers.Map{"id": data.BeneficiaryId, "business_id": user.BusinessId})
	if err != nil {
		return response.ServerError(err)
	}
	feesDto := dtos.CalculateFeesDto{
		Currency:        constants.Currency(account.Currency),
		TransactionType: txnType,
		Amount:          data.Amount,
		Provider:        &currencySetting.Providers.DefaultOutflow,
	}
	if beneficiary.PaymentMethod == string(constants.PaymentMethodMobileMoney) {
		paymentMethod := constants.PaymentMethodMobileMoney
		feesDto.PaymentMethod = &paymentMethod
		feesDto.MomoProvider = beneficiary.MomoProvider
		country := constants.Country(beneficiary.Country)
		feesDto.Country = &country
	}

	// get fee
	fees, err := c.calculateTransactionFees(ctx, feesDto)
	if err != nil {
		return response.ServerError(err)
	}
	var totalFee float64
	var feeBreakDown []models.FeeBreakdown
	for _, fee := range fees {
		totalFee += fee.FeeAmount
		feeBreakDown = append(feeBreakDown, models.FeeBreakdown{
			Fee:      fee.FeeAmount,
			Provider: fee.Provider,
			Currency: constants.Currency(account.Currency),
		})
	}

	// get total amount to debit
	totalAmount := helpers.SumBigFloat(numericAmount.Float, big.NewFloat(totalFee))

	// let's ensure there is sufficient balance
	if accountBalance.AvailableBalance.Float.Cmp(totalAmount) == -1 {
		c.log.Debug("insufficient internal ledger balance: %s", accountBalance.AvailableBalance.String())
		return response.BadRequest(message.ErrInsufficientBalance)
	}

	// get beneficiary
	// beneficiary, err := c.repo.GetBeneficiary(ctx, helpers.Map{"id": data.BeneficiaryId, "business_id": user.BusinessId})
	// if err != nil {
	// 	return response.ServerError(err)
	// }
	// validate beneficiary currency
	if beneficiary.Currency != account.Currency {
		return response.BadRequest(message.ErrCurrencyMismatch)
	}
	accountDetails := account.DefaultAccountDetails
	if accountDetails == nil {
		accountDetails, err = c.getVaultaAccountDetails(constants.Currency(account.Currency), constants.ProviderAnchor)
		if err != nil {
			return response.ServerError(err)
		}
	}
	reference := helpers.GenerateTransactionReference(8, txnType.GetTag())
	destination := constants.TransactionSourceAccount
	// create debit transaction object
	newDebitTxn := &models.Transaction{
		BusinessId: business.Id,
		Source:     constants.TransactionSourceAccount,
		SourceId:   account.Id,
		// payment method details
		PaymentMethod: &beneficiary.PaymentMethod,
		RoutingNumber: beneficiary.RoutingNumber,
		SwiftCode:     beneficiary.SwiftCode,
		BankCode:      beneficiary.BankCode,
		SortCode:      beneficiary.SortCode,

		// from account details
		FromAccountType:   &accountDetails.AccountType,
		FromAccountName:   accountDetails.AccountName,
		FromAccountNumber: accountDetails.AccountNumber,
		FromBankName:      accountDetails.BankName,
		FromBankAddress:   accountDetails.BankAddress,

		// to account details
		Destination:     &destination,
		DestinationId:   &beneficiary.Id,
		ToAccountType:   beneficiary.AccountType,
		ToAccountName:   &beneficiary.AccountName,
		ToAccountNumber: &beneficiary.AccountNumber,
		ToBankName:      &beneficiary.BankName,
		ToBankAddress:   beneficiary.BankAddress,
		MomoProvider:    beneficiary.MomoProvider,
		MobileNumber:    beneficiary.MobileNumber,

		Reference:       reference,
		Channel:         constants.TransactionChannelApp.ToString(),
		Mode:            constants.TransactionModeDebit.ToString(),
		TransactionType: txnType.ToString(),
		Status:          constants.TransactionStatusPendingApproval.ToString(),

		FromAmount:   numericAmount,
		FromCurrency: account.Currency,
		ToAmount:     numericAmount,
		ToCurrency:   account.Currency,
		FeeCurrency:  account.Currency,
		Fee:          totalFee,
		FeeBreakdown: models.FeeBreakdownData{
			Data: feeBreakDown,
		},
		Narration: &data.Narration,
	}
	// create debit transaction
	txn, err := c.repo.CreateTransaction(ctx, newDebitTxn)
	if err != nil {
		return response.ServerError(err)
	}
	// debit to lien
	if _, err = c.DebitBalanceToLien(ctx, account.BalanceId, txn, models.BigFloat{Float: totalAmount}); err != nil {
		// fail txn
		if updateTxnErr := c.repo.UpdateTransactionByID(ctx, txn.Id, &models.Transaction{
			Status:        string(constants.TransactionStatusFailed),
			FailureReason: helpers.PointerString(err.Error()),
		}); updateTxnErr != nil {
			c.log.Debug(">>> SendSinglePayout: update transaction error :%v", updateTxnErr)
		}
		// clear receipt cache
		if clearCacheErr := c.clearReceiptCache(ctx, txn.BusinessId, txn.Reference); clearCacheErr != nil {
			c.log.Debug(">>> SendSinglePayout: Clear Receipt Cache Error :%v", clearCacheErr)
		}
		return response.ServerError(err)
	}

	// upload invoice if provided
	if data.Invoice != nil {
		if err = c.handleTransactionInvoiceUpload(ctx, business, txn, data.Invoice); err != nil {
			return response.ServerError(err)
		}
	}

	// process transaction based on beneficiary payment method
	// if err = c.processSendPayout(ctx, txn, accountDetails, beneficiary); err != nil {
	// 	return response.ServerError(err)
	// }
	if err = c.sendAccountPayoutRequestSlackAlert(user, txn, business.CompanyName); err != nil {
		c.log.Debug(">>>>> ERROR SENDING ACCOUNT REQUEST ALERT: %v", err)
	}
	// add to audit log
	if err = c.logAccountPayoutTransactionCreated(ctx, user, data, txn.Id, source); err != nil {
		c.log.Debug(">>>>> ERROR ADDING PAYOUT TRANSACTION CREATED ACTION TO AUDIT LOG: %v", err)
	}

	return response.Success(constant.PayoutSuccessfullyCreated, txn)
}

func (c *Core) handleTransactionInvoiceUpload(ctx context.Context, business *models.Business, txn *models.Transaction, document *multipart.FileHeader) error {
	if document == nil {
		return nil
	}

	attachmentKinds := []upload.AttachmentKind{upload.AttachmentKindImagePNG, upload.AttachmentKindImageJPEG, upload.AttachmentKindImageJPG, upload.AttachmentKindPDF}
	formattedTimeZone := helpers.FormatTimeZone(constant.DefaultTimeZone)

	address := fmt.Sprintf("businesses/%s/transaction-invoices/%s-%s-%s", business.Slug, txn.Reference, formattedTimeZone, uuid.New().String())
	uploadedInvoice, err := c.uploadDocument(int64(constants.MaxFileSize), address, document, attachmentKinds)
	if err != nil {
		return err
	}
	// create a new document entry
	_, err = c.repo.CreateDocument(ctx, &models.Document{
		BusinessId:   business.Id,
		DocumentType: constants.DocumentKindTransactionInvoice.String(),
		Url:          uploadedInvoice.Url,
		Object:       helpers.PointerString("transaction"),
		ObjectId:     &txn.Id,
	})
	return err
}

func (c *Core) getVaultaAccountDetails(currency constants.Currency, provider constants.Provider) (*models.AccountDetail, error) {
	var accountDetail models.AccountDetail
	switch currency {
	case constants.CurrencyNGN:
		switch provider {
		case constants.ProviderAnchor:
			accountDetail.SettlementAccountType = banking.AnchorAccountTypeDepositAccount.ToString()
			accountDetail.SettlementAccountId = c.Config.AnchorVaultaMasterAccount
			accountDetail.VirtualAccountId = c.Config.AnchorVaultaVirtualAccountId
			accountDetail.AccountType = string(banking.AnchorAccountTypeDepositAccount)
			accountDetail.AccountName = helpers.PointerString(banking.AnchorVaultaAccountName)
			accountDetail.AccountNumber = helpers.PointerString(c.Config.AnchorVaultaAccountNumber)
			accountDetail.BankName = helpers.PointerString(c.Config.AnchorVaultaBankName)
		case constants.ProviderWema:
			accountDetail.AccountName = helpers.PointerString(constants.WemaAccountName.ToString())
			accountDetail.AccountNumber = helpers.PointerString(constants.WemaAccountNumber.ToString())
			accountDetail.BankName = helpers.PointerString("Wema Bank")
		}

	default:
		accountDetail.SettlementAccountType = banking.AnchorAccountTypeDepositAccount.ToString()
		accountDetail.SettlementAccountId = "N/A"
		accountDetail.VirtualAccountId = "N/A"
		accountDetail.AccountType = string(banking.AnchorAccountTypeDepositAccount)
		accountDetail.AccountName = helpers.PointerString("N/A")
		accountDetail.AccountNumber = helpers.PointerString("N/A")
		accountDetail.BankName = helpers.PointerString("N/A")
	}
	return &accountDetail, nil
}

func (c *Core) processSendAccountPayout(ctx context.Context, txn *models.Transaction, provider string, beneficiary *models.Beneficiary) error {
	switch *txn.PaymentMethod {
	case constants.PaymentMethodNUBAN.IsString():
		return c.processSendNubanPayout(ctx, provider, txn, beneficiary)
	default:
		return message.ErrPaymentMethodNotYetImplemented
	}
}

// processSendPayout handles sending NUBAN payout based on provider
func (c *Core) processSendNubanPayout(ctx context.Context, provider string, txn *models.Transaction, beneficiary *models.Beneficiary) error {
	switch provider {
	case constants.ProviderAnchor.String():
		return c.processSendAnchorPayout(ctx, txn, beneficiary)
	case constants.ProviderGlobus.String():
		return c.processSendGlobusPayout(ctx, txn)
	default:
		return message.ErrProviderNotSupported
	}
}

// processSendAnchorPayout handles the payout process for the Anchor provider
func (c *Core) processSendAnchorPayout(ctx context.Context, txn *models.Transaction, beneficiary *models.Beneficiary) error {
	beneficiaryProvider, err := c.repo.GetBeneficiaryProvider(ctx, helpers.Map{"beneficiary_id": beneficiary.Id, "provider": constants.ProviderAnchor})
	if err != nil {
		return err
	}
	debitAccount := &models.AccountDetail{
		SettlementAccountId: c.Config.AnchorVaultaMasterAccount,
		AccountType:         string(banking.AnchorAccountTypeDepositAccount),
		AccountName:         helpers.PointerString(banking.AnchorVaultaAccountName),
		AccountNumber:       helpers.PointerString(c.Config.AnchorVaultaAccountNumber),
		BankName:            helpers.PointerString(c.Config.AnchorVaultaBankName),
	}
	anchorData, err := c.banking.Anchor.BankTransfer(txn, debitAccount, beneficiaryProvider)
	if err != nil {
		return err
	}

	// store processor data
	processorData := &models.ProcessorData{
		Object:       "transaction",
		ObjectRef:    txn.Id,
		Processor:    constants.ProviderAnchor.String(),
		ProcessorRef: anchorData.Id,
	}

	_, err = c.repo.CreateProcessorData(ctx, processorData)
	return err
}

// processSendGlobusPayout handles the payout process for the Globus provider
func (c *Core) processSendGlobusPayout(ctx context.Context, txn *models.Transaction) error {
	amountFloat, _ := txn.FromAmount.GetFloat()
	txnId := uuid.NewString()
	// store processor data
	processorData := &models.ProcessorData{
		Object:       "transaction",
		ObjectRef:    txn.Id,
		Processor:    constants.ProviderGlobus.String(),
		ProcessorRef: txnId,
	}

	if _, err := c.repo.CreateProcessorData(ctx, processorData); err != nil {
		return err
	}
	_, err := c.banking.Globus.SingleTransfer(ctx, &banking.GlobusSingleTransferDto{
		SourceAccount:          c.Config.GlobusVaultaAccount,
		SourceAccountName:      string(constants.GlobusAccountName),
		SourceCcy:              constants.CurrencyNGN.ToString(),
		DestinationAccount:     *txn.ToAccountNumber,
		DestinationAccountName: *txn.ToAccountName,
		DestinationBankCode:    *txn.BankCode,
		DestinationCcy:         constants.CurrencyNGN.ToString(),
		Amount:                 amountFloat / 100,
		TransId:                uuid.NewString(),
		Narration:              *txn.Narration,
		AppUser:                "tparty",                                 // !!!! TODO Clarify with the globus bank tech team
		NipNameEnqRef:          helpers.GetNIBSSTransactionReference(""), // !!!! TODO Clarify with the globus bank tech team
	})
	if err != nil {
		return err
	}
	// get business
	business, err := c.repo.GetBusiness(ctx, helpers.Map{"id": txn.BusinessId})
	if err != nil {
		return err
	}
	return c.completeAccountPayoutSuccessful(ctx, txn, constants.ProviderGlobus.String(), business)
}

func (c *Core) HandleMagmaSendPayoutCompleted(ctx context.Context, data *banking.MagmaSendPayoutWebhook) *response.Response {
	if data.Event == banking.MagmaSendWebhookEventSuccess {
		return c.processPayoutSuccessful(ctx, data.GetAccountPayoutObject(), constants.ProviderAnchor.String())
	}
	if data.Event == banking.MagmaSendWebhookEventFailed {
		return c.processPayoutFailed(ctx, data.GetAccountPayoutObject(), constants.ProviderAnchor.String())
	}
	return response.BadRequest(message.ErrEventTypeNotSupported)
}

func (c *Core) HandleAnchorPayoutCompleted(ctx context.Context, data *banking.NipEventData) *response.Response {
	if data.Type == banking.AnchorEventTypeNipTransferSuccessful.ToString() {
		return c.processPayoutSuccessful(ctx, data.GetAccountPayoutObject(), constants.ProviderAnchor.String())
	}
	if data.Type == banking.AnchorEventTypeNipTransferFailed.ToString() {
		return c.processPayoutFailed(ctx, data.GetAccountPayoutObject(), constants.ProviderAnchor.String())
	}
	return response.BadRequest(message.ErrEventTypeNotSupported)
}

func (c *Core) processPayoutSuccessful(ctx context.Context, data *banking.AccountPayoutObject, provider string) *response.Response {
	processorData, err := c.repo.GetProcessorData(ctx, helpers.Map{"processor": provider, "processor_ref": data.ProviderReference})
	if err != nil {
		return response.ServerError(err)
	}

	txn, err := c.repo.GetTransaction(ctx, helpers.Map{"id": processorData.ObjectRef})
	if err != nil {
		return response.ServerError(err)
	}

	business, err := c.repo.GetBusiness(ctx, helpers.Map{"id": txn.BusinessId})
	if err != nil {
		return response.ServerError(err)
	}

	// check txn type
	switch txn.Source {
	case constants.TransactionSourceAccount:
		// send slack alert
		if err = c.sendAccountPayoutSlackAlert(ctx, txn, provider); err != nil {
			c.log.Debug(">>>> sendAccountPayoutSlackAlert error : %v", err)
		}
	case constants.TransactionSourceCryptoWallet:
		if err = c.sendCryptoToAccountSlackAlert(ctx, txn, business.CompanyName, provider); err != nil {
			c.log.Debug(">>>> sendCryptoToAccountSlackAlert error : %v", err)
		}
		provider = constants.ProviderFireblocks.String()
	}

	// check transaction
	if txn.Status != constants.TransactionStatusPending.ToString() {
		return response.BadRequest(message.ErrInvalidTransaction)
	}

	if err = c.completeAccountPayoutSuccessful(ctx, txn, provider, business); err != nil {
		return response.ServerError(err)
	}

	return response.Success(constant.Success, nil)
}

// completeAccountPayoutSuccessful method used to complete account payout transaction
func (c *Core) completeAccountPayoutSuccessful(ctx context.Context, txn *models.Transaction, provider string, business *models.Business) error {
	amount := txn.FromAmount
	sourceBalance, err := c.getSourceBalance(ctx, txn)
	if err != nil {
		return err
	}
	fromCurrency := txn.FromCurrency
	// get GL account
	glAccount, err := c.repo.GetSingleGlAccount(ctx, helpers.Map{
		"provider": provider,
		"currency": fromCurrency,
		"slug":     fmt.Sprintf("%s-main", strings.ToLower(fromCurrency)),
	})
	if err != nil {
		return err
	}

	// get GL account
	glFeeAccount, err := c.repo.GetSingleGlAccount(ctx, helpers.Map{
		"provider": provider,
		"currency": txn.FeeCurrency,
		"slug":     fmt.Sprintf("%s-fees", strings.ToLower(txn.FeeCurrency)),
	})
	if err != nil {
		return err
	}

	glSplit := []models.GlAccountSplit{
		{
			Amount:  amount,
			Balance: *glAccount.Balance,
		},
		{
			Amount:  models.BigFloat{Float: big.NewFloat(txn.Fee)},
			Balance: *glFeeAccount.Balance,
		},
	}
	// debit lien to GL
	if _, err := c.DebitLienToGl(ctx, sourceBalance.Id, txn, glSplit); err != nil {
		return err
	}

	// update transaction
	if err = c.repo.UpdateTransactionByID(ctx, txn.Id, &models.Transaction{
		Status:      constants.TransactionStatusSuccess.ToString(),
		CompletedAt: helpers.PointerTime(time.Now().UTC()),
	}); err != nil {
		return err
	}
	// create txn history data
	changeHistory := &models.ChangeHistory{
		BusinessId:  txn.BusinessId,
		ObjectRef:   "transaction",
		ObjectId:    txn.Id,
		Status:      constants.HistoryStatusCompleted.ToString(),
		Comment:     helpers.PointerString(constant.TransactionCompletedSuccessfully),
		SubmittedBy: provider,
	}

	_, err = c.repo.CreateChangeHistory(ctx, changeHistory)
	if err != nil {
		c.log.Debug(">>>>> Error creating change history ; %v", err)
	}
	// clear receipt cache
	if err = c.clearReceiptCache(ctx, txn.BusinessId, txn.Reference); err != nil {
		c.log.Debug(">>> processPayoutSuccessful: Clear Receipt Cache Error :%v", err)
	}
	// send debit transaction notification
	if txn.TransactionType == constants.TransactionTypeAccountPayout.ToString() {
		if err = c.sendTransactionPayOutNotification(ctx, txn, sourceBalance.Id, business); err != nil {
			c.log.Debug(">>>>>>>> sendTransactionPayOutNotification error >>>> %v", err)
		}
	}

	// check if this is deposit instant fx of crypto to account
	if txn.Source == constants.TransactionSourceCryptoWallet && txn.TransactionType == constants.TransactionTypeBalanceInstantFX.ToString() {
		err = c.handleCryptoToAccountInstantFXFinalDepositFlow(ctx, txn)
		if err != nil {
			c.log.Debug(">>>>> ERROR HANDLING CRYPTO TO ACCOUNT INSTANT FX DEPOSIT FLOW: %v", err)
		}
	}
	return nil
}

// handleCryptoToAccountInstantFXFinalFlow handles crypto wallet to account instant-fx transactions
func (c *Core) handleCryptoToAccountInstantFXFinalDepositFlow(ctx context.Context, txn *models.Transaction) error {
	amount := txn.FromAmount

	sourceWallet, err := c.repo.GetCryptoWallet(ctx, helpers.Map{"id": txn.SourceId, "display_symbol": txn.FromCurrency, "network": *txn.FromNetwork})
	if err != nil {
		c.log.Debug(">>>>> ERROR GETTING CRYPTO WALLET: %v", err)
		return err // we're returning error 'cause it would also fail on external wallet funding, no need to continue
	}
	if sourceWallet.Status != constants.CryptoWalletStatusActive.String() {
		return message.ErrCryptoWalletNotActive
	}

	// send to fireblocks
	transactionResponse, err := c.fireblocksService.TransferFundsFromVaultToVaultAccount(ctx, models.CreateVaultTransactionRequest{
		AssetID: sourceWallet.AssetId,
		Amount:  amount.String(),
		Source: models.TransactionSource{
			Id:   sourceWallet.ProviderReference,
			Type: models.PeerTypeVaultAccount,
		},
		Destination: models.FireblocksTransactionDestination{
			Id:   c.Config.FireblocksVaultaProviderReference,
			Type: models.PeerTypeVaultAccount,
		},
		Note:         *txn.Narration,
		ExternalTxId: &txn.Reference,
	}, uuid.NewString())
	if err != nil {
		c.log.Debug(">>>>> ERROR EXECUTING FIREBLOCKS TRANSACTION: %v", err)
		return err
	}

	// create processor data
	processorData := &models.ProcessorData{
		Object:       "transaction",
		ObjectRef:    txn.Id,
		Processor:    constants.ProviderFireblocks.String(),
		ProcessorRef: transactionResponse.Id,
	}

	processorData, err = c.repo.CreateProcessorData(ctx, processorData)
	if err != nil {
		c.log.Debug(">>>>> ERROR CREATING PROCESSOR DATA: %v", err)
		return err
	}

	// invert toAmount and toCurrency
	txn.ToAmount = amount
	txn.ToCurrency = sourceWallet.DisplaySymbol
	err = c.sendCryptoToCryptoSlackAlert(ctx, txn, constants.ProviderFireblocks.String())
	if err != nil {
		c.log.Debug("unable to send crypto to crypto slack alert: ", err)
	}
	return nil
}

// getSourceBalance retrieves the source balance for a transaction
func (c *Core) getSourceBalance(ctx context.Context, txn *models.Transaction) (*models.Balance, error) {
	var balance *models.Balance
	// check txn type
	switch txn.Source {
	case constants.TransactionSourceAccount:
		account, err := c.repo.GetAccount(ctx, helpers.Map{"id": txn.SourceId, "business_id": txn.BusinessId})
		if err != nil {
			return nil, err
		}
		balance = account.Balance
	case constants.TransactionSourceCryptoWallet:
		cryptoWallet, err := c.repo.GetCryptoWallet(ctx, helpers.Map{"id": txn.SourceId, "business_id": txn.BusinessId})
		if err != nil {
			return nil, err
		}
		balance = cryptoWallet.Balance
	}

	return balance, nil
}

func (c *Core) processPayoutFailed(ctx context.Context, data *banking.AccountPayoutObject, provider string) *response.Response {
	processorData, err := c.repo.GetProcessorData(ctx, helpers.Map{"processor": provider, "processor_ref": data.ProviderReference})
	if err != nil {
		return response.ServerError(err)
	}

	txn, err := c.repo.GetTransaction(ctx, helpers.Map{"id": processorData.ObjectRef})
	if err != nil {
		return response.ServerError(err)
	}

	// check transaction
	if txn.Status != constants.TransactionStatusPending.ToString() {
		return response.BadRequest(message.ErrInvalidTransaction)
	}

	account, err := c.repo.GetAccount(ctx, helpers.Map{"id": txn.SourceId})
	if err != nil {
		return response.ServerError(err)
	}

	c.ReverseLienToBalance(ctx, account.BalanceId, txn)

	// update transaction
	if err = c.repo.UpdateTransactionByID(ctx, txn.Id, &models.Transaction{
		Status:        constants.TransactionStatusFailed.ToString(),
		FailureReason: &data.FailureReason,
		CompletedAt:   helpers.PointerTime(time.Now().UTC()),
	}); err != nil {
		return response.ServerError(err)
	}
	// clear receipt cache
	if err = c.clearReceiptCache(ctx, txn.BusinessId, txn.Reference); err != nil {
		c.log.Debug(">>> processPayoutFailed: Clear Receipt Cache Error :%v", err)
	}
	return response.Success(constant.Success, nil)
}

func (c *Core) sendTransactionPayOutNotification(ctx context.Context, txn *models.Transaction, balanceId uuid.UUID, business *models.Business) error {

	// get current source balance
	balance, err := c.repo.GetBalanceById(ctx, balanceId)
	if err != nil {
		return err
	}
	content := helpers.Map{
		"amount":         helpers.FormatMoney(txn.FromCurrency, txn.FromAmount.Float, constants.Currency(txn.FromCurrency).HasMinor()),
		"toAmount":       helpers.FormatMoney(txn.ToCurrency, txn.ToAmount.Float, constants.Currency(txn.ToCurrency).HasMinor()),
		"fee":            helpers.FormatMoney(txn.FromCurrency, big.NewFloat(txn.Fee), constants.Currency(txn.FeeCurrency).HasMinor()),
		"type":           constants.TransactionType(txn.TransactionType).GetMappedString(),
		"mode":           txn.Mode,
		"name":           business.CompanyName,
		"narration":      txn.Narration,
		"reference":      txn.Reference,
		"accountName":    txn.ToAccountName,
		"accountNumber":  txn.ToAccountNumber,
		"bankName":       txn.ToBankName,
		"currentBalance": helpers.FormatMoney(txn.FromCurrency, balance.AvailableBalance.Float, constants.Currency(txn.FromCurrency).HasMinor()),
		"subject":        fmt.Sprintf("%s Transaction Completed", txn.FromCurrency),
		"date":           helpers.FormatTime(txn.CreatedAt, "Africa/Lagos"),
	}
	user := &models.NotificationUser{
		Email: business.Email,
	}

	return c.SendNotification(ctx, user, constant.NotificationTemplateTransactionPayout, content)
}
