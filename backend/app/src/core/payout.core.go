package core

import (
	"context"
	"fmt"
	"github.com/google/uuid"
	"math/big"
	"strings"
	"time"

	"backend.app/src/common/constant"
	"backend.app/src/common/message"
	"backend.app/src/dtos"
	"github.com/Vaulta-Inc/go-internals/common/constants"
	"github.com/Vaulta-Inc/go-internals/integrations/banking"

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
	if err = c.validateSourceAccount(account, data.Currency.ToString()); err != nil {
		return response.BadRequest(err)
	}

	// get ledger balance
	accountBalance, err := c.findAndVerifyBalance(ctx, account.BalanceId, 10)
	if err != nil {
		return response.ServerError(err)
	}

	// check for insufficient balance
	numericAmount := models.BigFloat{Float: big.NewFloat(data.Amount)}

	// let's ensure there is sufficient balance
	if accountBalance.AvailableBalance.Float.Cmp(numericAmount.Float) == -1 {
		c.log.Debug("insufficient internal ledger balance: %s", accountBalance.AvailableBalance.String())
		return response.BadRequest(message.ErrInsufficientBalance)
	}
	// get beneficiary
	beneficiary, err := c.repo.GetBeneficiary(ctx, helpers.Map{"id": data.BeneficiaryId, "business_id": user.BusinessId})
	if err != nil {
		return response.ServerError(err)
	}
	// validate beneficiary currency
	if beneficiary.Currency != data.Currency.ToString() {
		return response.BadRequest(message.ErrCurrencyMismatch)
	}
	accountDetails := account.DefaultAccountDetails
	txnType := constants.TransactionTypeAccountPayout
	reference := helpers.GenerateTransactionReference(8, txnType.GetTag())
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
		ToAccountType:   beneficiary.AccountType,
		ToAccountName:   &beneficiary.AccountName,
		ToAccountNumber: &beneficiary.AccountNumber,
		ToBankName:      &beneficiary.BankName,
		ToBankAddress:   beneficiary.BankAddress,

		Reference:       reference,
		Channel:         constants.TransactionChannelApp.ToString(),
		Mode:            constants.TransactionModeDebit.ToString(),
		TransactionType: txnType.ToString(),
		Status:          constants.TransactionStatusPending.ToString(),

		FromAmount:   numericAmount,
		FromCurrency: data.Currency.ToString(),
		ToAmount:     numericAmount,
		ToCurrency:   data.Currency.ToString(),
		FeeCurrency:  data.Currency.ToString(),
		Narration:    &data.Narration,
	}
	// create debit transaction
	txn, err := c.repo.CreateTransaction(ctx, newDebitTxn)
	if err != nil {
		return response.ServerError(err)
	}
	// debit to lien
	if _, err = c.DebitBalanceToLien(ctx, account.BalanceId, txn, numericAmount); err != nil {
		// fail txn
		c.repo.UpdateTransactionByID(ctx, txn.Id, &models.Transaction{
			Status:        string(constants.TransactionStatusFailed),
			FailureReason: helpers.PointerString(err.Error()),
		})
		return response.ServerError(err)
	}
	// process transaction based on beneficiary payment method
	if err = c.processSendPayout(ctx, txn, accountDetails, beneficiary); err != nil {
		return response.ServerError(err)
	}

	// add to audit log
	if err = c.logAccountPayoutTransactionCreated(ctx, user, data, txn.Id, source); err != nil {
		c.log.Debug(">>>>> ERROR ADDING PAYOUT TRANSACTION CREATED ACTION TO AUDIT LOG: %v", err)
	}

	return response.Success(constant.PayoutSuccessfullyCreated, txn)
}

func (c *Core) processSendPayout(ctx context.Context, txn *models.Transaction, account *models.AccountDetail, beneficiary *models.Beneficiary) error {
	var provider, providerTxnId string
	switch *txn.PaymentMethod {
	case constants.PaymentMethodNUBAN.IsString():
		provider = constants.ProviderAnchor.String()
		beneficiaryProvider, err := c.repo.GetBeneficiaryProvider(ctx, helpers.Map{"beneficiary_id": beneficiary.Id, "provider": provider})
		if err != nil {
			return err
		}
		account.ProviderReference = c.Config.AnchorVaultaMasterAccount
		account.AccountType = string(banking.AnchorAccountTypeDepositAccount)
		anchorData, err := c.banking.Anchor.BankTransfer(txn, account, beneficiaryProvider)
		if err != nil {
			return err
		}
		providerTxnId = anchorData.Id

	default:
		return message.ErrPaymentMethodNotYetImplemented
	}

	// store processor data
	processorData := &models.ProcessorData{
		Object:       "transaction",
		ObjectRef:    txn.Id,
		Processor:    provider,
		ProcessorRef: providerTxnId,
	}

	_, err := c.repo.CreateProcessorData(ctx, processorData)
	return err
}

func (c *Core) validateSourceAccount(account *models.Account, currency string) error {
	if account.Status == constants.AccountStatusPND.ToString() {
		return message.ErrAccountRestricted
	}
	if account.Status != constants.AccountStatusActive.ToString() {
		return message.ErrAccountNotActive
	}
	if account.DefaultAccountDetails == nil {
		return message.ErrAccountDetailNotFound
	}
	// validate currency with account currency
	if account.Currency != currency {
		return message.ErrCurrencyMismatch
	}
	return nil
}

func (c *Core) HandleAnchorPayoutCompleted(ctx context.Context, data *banking.NipEventData) *response.Response {
	if data.Type == banking.AnchorEventTypeNipTransferSuccessful.ToString() {
		return c.processPayoutSuccessful(ctx, data, constants.ProviderAnchor.String())
	}
	if data.Type == banking.AnchorEventTypeNipTransferFailed.ToString() {
		return c.processPayoutFailed(ctx, data, constants.ProviderAnchor.String())
	}
	return response.BadRequest(message.ErrEventTypeNotSupported)
}

func (c *Core) processPayoutSuccessful(ctx context.Context, data *banking.NipEventData, provider string) *response.Response {
	processorData, err := c.repo.GetProcessorData(ctx, helpers.Map{"processor": provider, "processor_ref": data.Relationships.Transfer.Data.Id})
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
	amount := txn.FromAmount
	var (
		currency        string
		sourceBalanceId uuid.UUID
		glSplit         = []models.GlAccountSplit{}
	)

	// update to use strings.contains
	if strings.Contains(txn.TransactionType, string(constant.InstantFXString)) {
		//if txn.TransactionType == constants.TransactionTypeBalanceInstantFX.ToString() {
		currency = txn.ToCurrency

		// get gl main account
		glMainAccount, err := c.repo.GetSingleGlAccount(ctx, helpers.Map{"currency": currency, "slug": fmt.Sprintf("%s-main", strings.ToLower(currency)), "provider": provider})
		if err != nil {
			return response.ServerError(err)
		}

		glMainBalance, err := c.findAndVerifyBalance(ctx, glMainAccount.BalanceId, 10)
		if err != nil {
			return response.ServerError(err)
		}
		sourceBalanceId = glMainBalance.Id

		// invert transaction object
		invertTxn := txn
		invertTxn.FromAmount = txn.ToAmount
		invertTxn.Fee = 0

		// debit lien to GL
		if _, err = c.DebitLienToGl(ctx, sourceBalanceId, invertTxn, glSplit); err != nil {
			return response.ServerError(err)
		}

		// update transaction
		if err = c.repo.UpdateTransactionByID(ctx, txn.Id, &models.Transaction{
			Status:      constants.TransactionStatusSuccess.ToString(),
			CompletedAt: helpers.PointerTime(time.Now().UTC()),
		}); err != nil {
			return response.ServerError(err)
		}

	} else {
		account, err := c.repo.GetAccount(ctx, helpers.Map{"id": txn.SourceId})
		if err != nil {
			return response.ServerError(err)
		}
		currency = account.Currency
		sourceBalanceId = account.BalanceId

		// get GL account
		glAccount, err := c.repo.GetSingleGlAccount(ctx, helpers.Map{
			"provider": provider,
			"currency": currency,
			"slug":     fmt.Sprintf("%s-main", strings.ToLower(currency)),
		})
		if err != nil {
			return response.ServerError(err)
		}

		glSplit = []models.GlAccountSplit{
			{
				Amount:  amount,
				Balance: *glAccount.Balance,
			},
		}
		// debit lien to GL
		if _, err = c.DebitLienToGl(ctx, sourceBalanceId, txn, glSplit); err != nil {
			return response.ServerError(err)
		}

		// update transaction
		if err = c.repo.UpdateTransactionByID(ctx, txn.Id, &models.Transaction{
			Status:      constants.TransactionStatusSuccess.ToString(),
			CompletedAt: helpers.PointerTime(time.Now().UTC()),
		}); err != nil {
			return response.ServerError(err)
		}

		// send debit transaction notification
		if err = c.sendTransactionPayOutNotification(ctx, txn, account); err != nil {
			c.log.Debug(">>>>>>>> sendTransactionPayOutNotification error >>>> %v", err)
		}
	}

	return response.Success(constant.Success, nil)
}

func (c *Core) processPayoutFailed(ctx context.Context, data *banking.NipEventData, provider string) *response.Response {
	processorData, err := c.repo.GetProcessorData(ctx, helpers.Map{"processor": provider, "processor_ref": data.Relationships.Transfer.Data.Id})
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
		FailureReason: &data.Attributes.FailureReason,
		CompletedAt:   helpers.PointerTime(time.Now().UTC()),
	}); err != nil {
		return response.ServerError(err)
	}

	return response.Success(constant.Success, nil)
}

func (c *Core) sendTransactionPayOutNotification(ctx context.Context, txn *models.Transaction, account *models.Account) error {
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
		"amount":         helpers.FormatMoney(txn.FromCurrency, txn.FromAmount.Float, constants.Currency(txn.FromCurrency).HasMinor()),
		"fee":            helpers.FormatMoney(txn.FromCurrency, big.NewFloat(txn.Fee), constants.Currency(txn.FromCurrency).HasMinor()),
		"type":           helpers.FormatTransactionType(txn.TransactionType),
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
