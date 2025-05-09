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
)

// HandleMetaMapVerification handles the meta map verification
func (c *Core) HandleMetaMapVerification(ctx context.Context, event *dtos.MetaMapVerificationDto) *response.Response {
	if event.EventName == constant.MetaMapEventVerificationInputCompleted.String() {
		return c.handleVerificationInputsCompleted(ctx, event)
	}

	if event.EventName == constant.MetaMapEventVerificationCompleted.String() {
		return c.handleVerificationCompleted(ctx, event)
	}

	return response.BadRequest(errors.New("event not yet implemented"))
}

// handleVerificationInputsCompleted handles the verification inputs completed step
func (c *Core) handleVerificationInputsCompleted(ctx context.Context, event *dtos.MetaMapVerificationDto) *response.Response {
	if event.FlowId == c.Config.MetaMapBioVerificationFlowId {
		// biometrics verification
		return c.processBiometricsVerificationInputsCompleted(ctx, event)
	}

	if event.FlowId == c.Config.MetaMapDirectorVerificationFlowId {
		// biometrics verification
		return c.processDirectorVerificationInputCompleted(ctx, event)
	}

	return response.BadRequest(message.ErrInvalidFlowId)
}

func (c *Core) handleVerificationCompleted(ctx context.Context, event *dtos.MetaMapVerificationDto) *response.Response {

	if event.FlowId == c.Config.MetaMapBioVerificationFlowId {
		// biometrics verification
		return c.processBiometricsVerificationVerified(ctx, event)
	}

	if event.FlowId == c.Config.MetaMapDirectorVerificationFlowId {
		// biometrics verification
		return c.processDirectorVerificationVerified(ctx, event)
	}

	return response.BadRequest(message.ErrInvalidFlowId)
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
	// conclude debit txn
	if err := c.repo.UpdateTransactionByID(ctx, debitTxn.Id, &models.Transaction{Status: string(constant.TransactionStatusSuccess)}); err != nil {
		return response.ServerError(err)
	}
	// create credit transaction
	destinationWallet, err := c.repo.GetCryptoWallet(ctx, helpers.Map{"id": *debitTxn.DestinationId})
	if err != nil {
		return response.ServerError(err)
	}
	trxDestination := constants.TransactionSourceCryptoWallet
	creditTransaction := &models.Transaction{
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

	_, err = c.repo.CreateTransaction(ctx, creditTransaction)
	if err != nil {
		return response.ServerError(err)
	}

	// send debit transaction notification
	// send credit transaction notification

	return nil
}
