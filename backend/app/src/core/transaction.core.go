package core

import (
	"context"
	"errors"
	"strings"

	"backend.app/src/common/constant"
	"backend.app/src/common/message"
	"backend.app/src/dtos"
	"github.com/Vaulta-Inc/go-internals/common/constants"
	"github.com/Vaulta-Inc/go-internals/common/helpers"
	"github.com/Vaulta-Inc/go-internals/models"
	"github.com/Vaulta-Inc/go-internals/response"
	"github.com/google/uuid"
)

// GetAllTransactions gets multiple transactions with pagination
func (c *Core) GetAllTransactions(ctx context.Context, user *models.User, query *models.APIPagingDto) *response.Response {
	result, err := c.repo.GetAllTransactions(ctx, user.BusinessId, query)
	if err != nil {
		return response.ServerError(err)
	}

	return response.Success(constants.TransactionsSuccessfullyFetched, result)
}

// GetSingleTransaction gets a single transaction by its id
func (c *Core) GetSingleTransaction(ctx context.Context, transactionId, businessId uuid.UUID) *response.Response {
	filter := map[string]interface{}{
		"id":          transactionId,
		"business_id": businessId,
	}

	transaction, err := c.repo.GetTransaction(ctx, filter)
	if err != nil {
		return response.ServerError(err)
	}

	return response.Success(constants.TransactionSuccessfullyFetched, transaction)
}

// HandleFireBlockTransaction handles the fire blocks transactions
func (c *Core) HandleFireBlockTransaction(ctx context.Context, data *dtos.FireBlocksTransactionEventDto) *response.Response {

	if data.EventKey != constant.EventKeyTransaction.ToString() {
		return response.BadRequest(message.ErrInvalidEventKey)
	}

	// fetch processor data
	processorData, err := c.repo.GetProcessorData(ctx, helpers.Map{"object": "transaction", "processor_ref": data.TxnId})
	if err != nil && err != message.ErrProcessorDataNotFound {
		return response.ServerError(err)
	}

	if processorData == nil {
		return response.BadRequest(message.ErrProcessorDataNotFound)
	}
	// fetch transaction
	debitTxn, err := c.repo.GetTransaction(ctx, helpers.Map{"id": processorData.ObjectRef})
	if err != nil && err != message.ErrTransactionNotFound {
		return response.ServerError(err)
	}
	if debitTxn == nil {
		return response.BadRequest(message.ErrTransactionNotFound)
	}

	// ensure transaction is in a pending state
	if debitTxn.Status != string(constant.TransactionStatusPending) {
		return response.BadRequest(message.ErrInvalidTransaction)
	}

	// conclude completed debit transaction
	if strings.ToLower(data.Event) == string(constant.FireBlocksEventCompleted) {
		return c.fireblocksWalletToWalletTransferSuccessful(ctx, debitTxn)
	}

	if strings.ToLower(data.Event) == string(constant.FireBlocksEventFailed) {
		return c.fireblocksWalletToWalletTransferFailed(ctx, debitTxn)
	}

	return response.BadRequest(errors.New("event not yet implemented"))
}

// fireblocksWalletToWalletTransferSuccessful wallet to wallet transfer successful
func (c *Core) fireblocksWalletToWalletTransferFailed(ctx context.Context, debitTxn *models.Transaction) *response.Response {
	if err := c.repo.UpdateTransactionByID(ctx, debitTxn.Id, &models.Transaction{Status: string(constant.TransactionStatusFailed)}); err != nil {
		return response.ServerError(err)
	}

	return response.Success(constant.Success, nil)
}

// fireblocksWalletToWalletTransferSuccessful wallet to wallet transfer successful
func (c *Core) fireblocksWalletToWalletTransferSuccessful(ctx context.Context, debitTxn *models.Transaction) *response.Response {

	// get source wallet
	sourceWallet, err := c.repo.GetCryptoWallet(ctx, helpers.Map{"id": debitTxn.SourceId})
	if err != nil {
		return response.ServerError(err)
	}

	if sourceWallet.Status != constants.CryptoWalletStatusActive.String() {
		return response.ServerError(message.ErrInactiveCryptoWallet)
	}

	// get destination wallet
	destinationWallet, err := c.repo.GetCryptoWallet(ctx, helpers.Map{"id": *debitTxn.DestinationId})
	if err != nil {
		return response.ServerError(err)
	}

	// create credit transaction
	trxDestination := constants.TransactionSourceCryptoWallet
	creditTransaction := &models.Transaction{
		Id:              uuid.New(),
		BusinessId:      destinationWallet.BusinessId,
		Source:          constants.TransactionSourceCryptoWallet,
		SourceId:        destinationWallet.Id,
		Destination:     &trxDestination,
		DestinationId:   debitTxn.DestinationId,
		Reference:       helpers.GenerateUniqueReferenceId(12),
		Channel:         constants.TransactionChannelCrypto.ToString(),
		Mode:            constants.TransactionModeDebit.ToString(),
		TransactionType: debitTxn.TransactionType,
		Status:          constants.TransactionStatusSuccess.ToString(),
		FromAmount:      debitTxn.FromAmount,
		FromCurrency:    debitTxn.FromCurrency,
		FromNetwork:     debitTxn.FromNetwork,
		ToAmount:        debitTxn.ToAmount,
		ToCurrency:      debitTxn.ToCurrency,
		ToNetwork:       debitTxn.ToNetwork,
		Narration:       debitTxn.Narration,
	}

	// move amount to wallet
	_, err = c.BalanceToBalanceTransfer(ctx, debitTxn.Id, sourceWallet.BalanceId, destinationWallet.BalanceId, debitTxn.FromAmount, creditTransaction)
	if err != nil {
		// fail debit txn
		if err := c.repo.UpdateTransactionByID(ctx, debitTxn.Id, &models.Transaction{Status: string(constant.TransactionStatusFailed), FailureReason: helpers.PointerString(err.Error())}); err != nil {
			return response.ServerError(err)
		}
		return response.ServerError(err)
	}

	// conclude debit txn
	if err := c.repo.UpdateTransactionByID(ctx, debitTxn.Id, &models.Transaction{Status: string(constant.TransactionStatusSuccess)}); err != nil {
		return response.ServerError(err)
	}

	// create credit txn with a pending status
	_, err = c.repo.CreateTransaction(ctx, creditTransaction)
	if err != nil {
		return response.ServerError(err)
	}

	// send debit transaction notification
	if err = c.sendCryptoTransactionNotification(ctx, debitTxn, sourceWallet, ""); err != nil {
		return response.ServerError(err)
	}
	// send credit transaction notification
	if err = c.sendCryptoTransactionNotification(ctx, creditTransaction, destinationWallet, ""); err != nil {
		return response.ServerError(err)
	}

	return nil
}

// send transaction notification
func (c *Core) sendCryptoTransactionNotification(ctx context.Context, txn *models.Transaction, wallet *models.CryptoWallet, senderName string) error {
	business, err := c.repo.GetBusiness(ctx, helpers.Map{"id": txn.BusinessId})
	if err != nil {
		return err
	}

	// get wallet balance
	balance, err := c.repo.GetBalanceById(ctx, wallet.BalanceId)
	if err != nil {
		return err
	}

	content := helpers.Map{
		"amount":         helpers.FormatCryptoAsset(txn.FromCurrency, txn.FromAmount.Float),
		"currentBalance": helpers.FormatCryptoAsset(txn.FromCurrency, balance.AvailableBalance.Float),
		"network":        txn.FromNetwork,
		"mode":           txn.Mode,
		"narration":      txn.Narration,
		"senderName":     senderName,
		"asset":          txn.FromCurrency,
		"companyName":    business.CompanyName,
		"subject":        "Transaction Notification",
		"txnTime":        helpers.FormatTime(*txn.CompletedAt, "Africa/Lagos"),
	}
	emailUser := &models.NotificationUser{
		Email: business.Email,
	}
	return c.SendNotification(ctx, emailUser, constant.NotificationTemplateDirectorVerificationCompleted, content)
}
