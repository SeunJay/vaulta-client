package core

import (
	"context"
	"math/big"

	"backend.app/src/common/constant"
	"backend.app/src/common/message"
	"backend.app/src/dtos"
	"github.com/Vaulta-Inc/go-internals/common/constants"

	"github.com/Vaulta-Inc/go-internals/common/helpers"
	"github.com/Vaulta-Inc/go-internals/models"
	"github.com/Vaulta-Inc/go-internals/response"
)

// CompleteSinglePayout method used to complete single payout to an account of same currency
func (c *Core) CompleteSinglePayout(ctx context.Context, data *dtos.SinglePayOutDto, user *models.User, source *models.AuditSource) *response.Response {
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
	beneficiary, err := c.repo.GetBeneficiary(ctx, helpers.Map{"id": data.BeneficiaryId})
	if err != nil {
		return response.ServerError(err)
	}
	// validate beneficiary currency
	if beneficiary.Currency != data.Currency.ToString() {
		return response.BadRequest(message.ErrCurrencyMismatch)
	}
	accountDetails := account.DefaultAccountDetails
	reference := helpers.GenerateTransactionReference(8)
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
		TransactionType: constants.TransactionTypePayout.ToString(),
		Status:          constants.TransactionStatusPending.ToString(),

		FromAmount:   numericAmount,
		FromCurrency: data.Currency.ToString(),
		ToAmount:     numericAmount,
		ToCurrency:   data.Currency.ToString(),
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
	if err = c.processPayout(ctx, txn, accountDetails, beneficiary); err != nil {
		return response.ServerError(err)
	}

	// add to audit log
	if err = c.logAccountPayoutTransactionCreated(ctx, user, data, txn.Id, source); err != nil {
		c.log.Debug(">>>>> ERROR ADDING PAYOUT TRANSACTION CREATED ACTION TO AUDIT LOG: %v", err)
	}

	return response.Success(constant.PayoutSuccessfullyCreated, txn)
}

func (c *Core) processPayout(ctx context.Context, txn *models.Transaction, account *models.AccountDetail, beneficiary *models.Beneficiary) error {

	var provider, providerTxnId string
	switch *txn.PaymentMethod {
	case constants.PaymentMethodNUBAN.IsString():
		provider = constants.ProviderAnchor.String()
		beneficiaryProvider, err := c.repo.GetBeneficiaryProvider(ctx, helpers.Map{"beneficiary_id": beneficiary.Id, "provider": provider})
		if err != nil {
			return nil
		}
		anchorData, err := c.banking.Anchor.BankTransfer(txn, account, beneficiaryProvider)
		if err != nil {
			return nil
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
