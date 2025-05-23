package core

import (
	"context"
	"errors"
	"fmt"
	"math/big"
	"strings"
	"time"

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
func (c *Core) HandleFireBlockTransaction(ctx context.Context, event *dtos.FireBlocksTransactionEventDto) *response.Response {
	if event.Data != nil {
		return c.HandleFireBlockTransactionWithData(ctx, event.Data)
	}
	/*if event.EventKey != constant.EventKeyTransaction.ToString() {
		return response.BadRequest(message.ErrInvalidEventKey)
	}

	// fetch processor data
	processorData, err := c.repo.GetProcessorData(ctx, helpers.Map{"object": "transaction", "processor_ref": event.TxnId})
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
	if strings.ToLower(event.Event) == string(constant.FireBlocksEventCompleted) {
		return c.fireblocksWalletToWalletTransferSuccessful(ctx, debitTxn)
	}

	if strings.ToLower(event.Event) == string(constant.FireBlocksEventFailed) {
		return c.fireblocksWalletToWalletTransferFailed(ctx, debitTxn)
	}
	*/
	return response.BadRequest(errors.New("event not yet implemented"))
}

/*// HandleFireBlockTransactionWithData handles the fire blocks transaction with the data object
func (c *Core) HandleFireBlockTransactionWithData(ctx context.Context, data *dtos.FireBlocksTransactionDataDto) *response.Response {
	if data.Operation == "TRANSFER" && data.Status == constant.FireBlocksEventCompleted.ToUpper() {
		return c.handleFireBlocksWalletFunding(ctx, data)
	}

	return response.BadRequest(errors.New("event not yet implemented"))
}*/

// HandleFireBlockTransactionWithData handles the fire blocks transaction with the data object
func (c *Core) HandleFireBlockTransactionWithData(ctx context.Context, data *dtos.FireBlocksTransactionDataDto) *response.Response {
	if data.Operation != "TRANSFER" {
		return response.BadRequest(errors.New("operation not supported"))
	}

	switch data.Status {
	case constant.FireBlocksEventCompleted.ToUpper():
		return c.handleCompletedTransfer(ctx, data)
	case constant.FireBlocksEventFailed.ToUpper():
		return c.handleFailedTransfer(ctx, data)
	default:
		return response.BadRequest(errors.New("event status not supported"))
	}
}

func (c *Core) handleCompletedTransfer(ctx context.Context, data *dtos.FireBlocksTransactionDataDto) *response.Response {
	// when it is wallet to wallet transfer
	if data.Source.Type == "VAULT_ACCOUNT" && data.Destination.Type == "VAULT_ACCOUNT" {
		return c.handleWalletToWalletCompleted(ctx, data)
	}

	// when it is external sources to wallet transfer
	if data.Source.Type == "UNKNOWN" && data.Destination.Type == "VAULT_ACCOUNT" {
		return c.handleFireblocksExternalToWalletCompleted(ctx, data)
	}

	return response.BadRequest(errors.New("transfer type not supported"))
}

func (c *Core) handleFailedTransfer(ctx context.Context, data *dtos.FireBlocksTransactionDataDto) *response.Response {
	if data.Source.Type == "VAULT_ACCOUNT" && data.Destination.Type == "VAULT_ACCOUNT" {
		return c.handleFireblocksWalletToWalletFailed(ctx, data)
	}

	return response.BadRequest(errors.New("transfer type not supported"))
}

func (c *Core) handleWalletToWalletCompleted(ctx context.Context, data *dtos.FireBlocksTransactionDataDto) *response.Response {
	// check if txn has been initially captured
	// fetch processor data
	processorData, err := c.repo.GetProcessorData(ctx, helpers.Map{"object": "transaction", "processor_ref": data.Id})
	if err != nil { // if no record found, then we need not proceed with this request
		return response.ServerError(err)
	}

	// get initial debit transaction
	debitTransaction, err := c.repo.GetTransaction(ctx, helpers.Map{"id": processorData.ObjectRef})
	if err != nil {
		return response.ServerError(err)
	}

	// we only expect pending status
	if debitTransaction.Status != string(constant.TransactionStatusPending) {
		return response.BadRequest(message.ErrTransactionAlreadyProcessed)
	}

	// get source wallet
	sourceWallet, err := c.getAndValidateWallet(ctx, debitTransaction.SourceId)
	if err != nil {
		return response.ServerError(err)
	}

	// update transaction to success then
	err = c.repo.UpdateTransactionByID(ctx, debitTransaction.Id, &models.Transaction{Status: string(constant.TransactionStatusSuccess), CompletedAt: helpers.PointerTime(time.Now().UTC())})
	if err != nil {
		return response.ServerError(err)
	}

	// send debit transaction notification
	go func() {
		if err = c.sendCryptoTransactionNotification(ctx, debitTransaction, sourceWallet, ""); err != nil {
			c.log.Debug("unable to send debit transaction notification: ", err)
			return
		}
	}()

	// then we handle the destination wallet funding
	return c.handleFireBlocksWalletFunding(ctx, data, &sourceWallet.BalanceId, false)
}

func (c *Core) handleFireblocksExternalToWalletCompleted(ctx context.Context, data *dtos.FireBlocksTransactionDataDto) *response.Response {
	// check if txn has been initially captured
	// fetch processor data
	processorData, err := c.repo.GetProcessorData(ctx, helpers.Map{"object": "transaction", "processor_ref": data.Id})
	if err != nil && !errors.Is(err, message.ErrProcessorDataNotFound) {
		return response.ServerError(err)
	}

	if processorData != nil {
		return response.BadRequest(message.ErrTransactionAlreadyProcessed)
	}

	// then we handle the destination wallet funding
	return c.handleFireBlocksWalletFunding(ctx, data, nil, true)
}

func (c *Core) handleFireblocksWalletToWalletFailed(ctx context.Context, data *dtos.FireBlocksTransactionDataDto) *response.Response {
	// check if txn has been initially captured
	// fetch processor data
	processorData, err := c.repo.GetProcessorData(ctx, helpers.Map{"object": "transaction", "processor_ref": data.Id})
	if err != nil {
		return response.ServerError(err)
	}

	// get initial debit transaction
	debitTransaction, err := c.repo.GetTransaction(ctx, helpers.Map{"id": processorData.ObjectRef})
	if err != nil {
		return response.ServerError(err)
	}

	// we only expect pending status
	if debitTransaction.Status != string(constant.TransactionStatusPending) {
		return response.BadRequest(message.ErrTransactionAlreadyProcessed)
	}

	// get source wallet
	sourceWallet, err := c.getAndValidateWallet(ctx, debitTransaction.SourceId)
	if err != nil {
		return response.ServerError(err)
	}

	// update transaction to failed
	err = c.repo.UpdateTransactionByID(ctx, debitTransaction.Id, &models.Transaction{Status: string(constant.TransactionStatusFailed)})
	if err != nil {
		return response.ServerError(err)
	}

	_, err = c.ReverseLienToBalance(ctx, sourceWallet.BalanceId, debitTransaction)
	if err != nil {
		return response.ServerError(err)
	}

	return response.Success("success", true)
}

func (c *Core) getAndValidateWallet(ctx context.Context, walletId uuid.UUID) (*models.CryptoWallet, error) {
	wallet, err := c.repo.GetCryptoWallet(ctx, helpers.Map{"id": walletId})
	if err != nil {
		return nil, err
	}

	if wallet.Status != constants.CryptoWalletStatusActive.String() {
		return nil, message.ErrInactiveCryptoWallet
	}

	return wallet, nil
}

// handleFireBlocksWalletFunding handles the funding/credit side to the wallet transaction gotten from fireblocks
// -- optional params: sourceCryptoWalletBalanceId *uuid.UUID, and isExternal bool
// if it is wallet-to-wallet, 'isExternal' will be false, and 'sourceCryptoWalletBalanceId' will be required
// if it is external to wallet, 'isExternal' will be true, and 'sourceCryptoWalletBalanceId' will be nil
func (c *Core) handleFireBlocksWalletFunding(ctx context.Context, data *dtos.FireBlocksTransactionDataDto, sourceCryptoWalletBalanceId *uuid.UUID, isExternal bool) *response.Response {
	// get destination wallet
	destinationWallet, err := c.repo.GetCryptoWallet(ctx, helpers.Map{"wallet_address": data.DestinationAddress})
	if err != nil {
		return response.ServerError(err)
	}
	currency := destinationWallet.DisplaySymbol
	network := data.AssetType
	reference := helpers.GenerateUniqueReferenceId(12)
	narration := fmt.Sprintf("Wallet Funding From %s to %s", data.Source.Name, data.Destination.Name)
	amountBigFloat, _ := new(big.Float).SetString(data.AmountInfo.NetAmount)
	amount := models.BigFloat{Float: amountBigFloat}
	// create credit txn with transaction data
	creditTransaction := &models.Transaction{
		BusinessId:      destinationWallet.BusinessId,
		Source:          constants.TransactionSourceCryptoWallet,
		SourceId:        destinationWallet.Id,
		Reference:       reference,
		Channel:         constants.TransactionChannelCrypto.ToString(),
		Mode:            constants.TransactionModeCredit.ToString(),
		TransactionType: constants.TransactionTypeCryptoWalletFunding.ToString(),
		Status:          constants.TransactionStatusSuccess.ToString(),
		FromAmount:      amount,
		FromCurrency:    currency,
		FromNetwork:     &network,
		ToAmount:        amount,
		ToCurrency:      currency,
		ToNetwork:       &network,
		Narration:       &narration,
		FromAddress:     &data.SourceAddress,
		ToAddress:       &data.DestinationAddress,
		TxnHash:         &data.TxHash,
		CompletedAt:     helpers.PointerTime(time.Now().UTC()),
	}

	newCreditTxn, err := c.repo.CreateTransaction(ctx, creditTransaction)
	if err != nil {
		return response.ServerError(err)
	}
	// create processor data and processor data
	if _, err = c.repo.CreateProcessorData(ctx, &models.ProcessorData{
		Object:       "transaction",
		ObjectRef:    newCreditTxn.Id,
		Processor:    constants.ProviderFireblocks.String(),
		ProcessorRef: data.Id,
	}); err != nil {
		return response.ServerError(err)
	}

	if isExternal {
		// get gl account
		glAccount, err := c.repo.GetSingleGlAccount(ctx, helpers.Map{"currency": destinationWallet.DisplaySymbol, "slug": fmt.Sprintf("%s-main", strings.ToLower(currency)), "provider": constants.ProviderFireblocks})
		if err != nil {
			return response.ServerError(err)
		}

		glBalance, err := c.repo.GetBalanceById(ctx, glAccount.BalanceId)
		if err != nil {
			return response.ServerError(err)
		}

		// credit destination wallet from GL account
		if _, err = c.CreditBalanceFromGl(ctx, destinationWallet.BalanceId, newCreditTxn.Id, []models.GlAccountSplit{
			{
				Amount:  amount,
				Balance: *glBalance,
			},
		}, amount); err != nil {
			return response.ServerError(err)
		}

		// send crypto wallet funding notification
		if err = c.sendCryptoTransactionNotification(ctx, creditTransaction, destinationWallet, data.Source.Name); err != nil {
			return response.ServerError(err)
		}
	} else {
		if sourceCryptoWalletBalanceId == nil {
			return response.BadRequest(errors.New("source crypto wallet balance id is required"))
		}
		// credit source wallet from lien
		if _, err = c.DebitLienToBalance(ctx, *sourceCryptoWalletBalanceId, destinationWallet.BalanceId, newCreditTxn); err != nil {
			return response.ServerError(err)
		}
	}

	return response.Success(constant.Success, nil)
}

/*// fireblocksWalletToWalletTransferFailed wallet-to-wallet transfer failed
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
		CompletedAt:     helpers.PointerTime(time.Now().UTC()),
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
}*/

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
	return c.SendNotification(ctx, emailUser, constant.NotificationTemplateCryptoTransactionTransfer, content)
}
