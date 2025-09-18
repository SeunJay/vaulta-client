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
	"github.com/Vaulta-Inc/go-internals/models"
	"github.com/Vaulta-Inc/go-internals/response"
)

// GetAllTransactions gets multiple transactions with pagination
func (c *Core) GetAllTransactions(ctx context.Context, user *models.User, query *models.APIPagingDto) *response.Response {
	result, err := c.repo.GetAllTransactions(ctx, user.BusinessId, query)
	if err != nil {
		return response.ServerError(err)
	}

	return response.Success(constants.TransactionsSuccessfullyFetched, &models.TransactionsDtoResponse{
		Transactions: models.ParseToTransactionsDto(c.Config.AppEnv, result.Transactions),
		PageInfo:     result.PageInfo,
	})
}

// GetSingleTransaction gets a single transaction by its id
func (c *Core) GetSingleTransaction(ctx context.Context, transactionId, businessId uuid.UUID) *response.Response {
	filter := helpers.Map{
		"id":          transactionId,
		"business_id": businessId,
	}

	transaction, err := c.repo.GetTransaction(ctx, filter)
	if err != nil {
		return response.ServerError(err)
	}

	historyData, err := c.repo.GetChangeHistory(ctx, helpers.Map{"business_id": businessId, "object_ref": "transaction", "object_id": transaction.Id})
	if err != nil {
		return response.ServerError(err)
	}
	transaction.History = historyData
	return response.Success(constants.TransactionSuccessfullyFetched, models.ParseToTransactionDto(c.Config.AppEnv, transaction))
}

// HandleFireBlockTransaction handles the fire blocks transactions
func (c *Core) HandleFireBlockTransaction(ctx context.Context, event *dtos.FireBlocksTransactionEventDto) *response.Response {
	if event.Data != nil {
		return c.HandleFireBlockTransactionWithData(ctx, event.Data)
	}

	return response.BadRequest(message.ErrEventTypeNotSupported)
}

// HandleFireBlockTransactionWithData handles the fire blocks transaction with the data object
func (c *Core) HandleFireBlockTransactionWithData(ctx context.Context, data *dtos.FireBlocksTransactionDataDto) *response.Response {
	if data.Operation != "TRANSFER" {
		return response.BadRequest(message.ErrOperationNotSupported)
	}

	switch data.Status {
	case constant.FireBlocksEventCompleted.ToUpper():
		return c.handleFireblocksCompletedTransfer(ctx, data)
	case constant.FireBlocksEventFailed.ToUpper():
		return c.handleFireblocksFailedTransfer(ctx, data)
	default:
		return response.BadRequest(message.ErrEventTypeNotSupported)
	}
}

func (c *Core) handleFireblocksCompletedTransfer(ctx context.Context, data *dtos.FireBlocksTransactionDataDto) *response.Response {
	// when it is wallet to wallet transfer
	if data.Source.Type == "VAULT_ACCOUNT" && data.Destination.Type == "VAULT_ACCOUNT" {
		resp := c.handleFireblocksWalletToWalletCompleted(ctx, data)
		if resp.Error != nil {
			c.log.Error("handleFireblocksWalletToWalletCompleted error: %v", resp.Error)
		}
		return resp
	}

	// when it is wallet to external wallet transfer
	// !!! TODO: test when the destination is internal to our fireblocks workspace
	if data.Source.Type == "VAULT_ACCOUNT" && (data.Destination.Type == "INTERNAL_WALLET" || data.Destination.Type == "ONE_TIME_ADDRESS") {
		resp := c.handleFireblocksWalletToExternalCompleted(ctx, data)
		if resp.Error != nil {
			c.log.Error("handleFireblocksWalletToExternalCompleted error: %v", resp.Error)
		}
		return resp
	}

	// when it is external sources to wallet transfer
	// we're catering for a wallet address outside our fireblocks workspace being registered as one of the external accounts on vaulta's system.
	// when this same wallet sends funds to any other the crypto wallets on our fireblocks' workplace, the source type will be INTERNAL_WALLET, hence this update. -- 05-SEP-2025
	if (data.Source.Type == "UNKNOWN" || data.Source.Type == "INTERNAL_WALLET") && data.Destination.Type == "VAULT_ACCOUNT" {
		resp := c.handleFireblocksExternalToWalletCompleted(ctx, data)
		if resp.Error != nil {
			c.log.Error("handleFireblocksExternalToWalletCompleted error: %v", resp.Error)
		}
		return resp
	}

	return response.BadRequest(message.ErrEventTypeNotSupported)
}

func (c *Core) handleFireblocksFailedTransfer(ctx context.Context, data *dtos.FireBlocksTransactionDataDto) *response.Response {
	if data.Source.Type == "VAULT_ACCOUNT" && (data.Destination.Type == "VAULT_ACCOUNT" || data.Destination.Type == "INTERNAL_WALLET" || data.Destination.Type == "ONE_TIME_ADDRESS") {
		resp := c.handleFireblocksWalletToWalletFailed(ctx, data)
		if resp.Error != nil {
			c.log.Error("handleFireblocksWalletToWalletFailed error: %v", resp.Error)
		}
		return resp
	}

	return response.BadRequest(message.ErrEventTypeNotSupported)
}

//func (c *Core) handleFireblocksWalletToWalletCompleted(ctx context.Context, data *dtos.FireBlocksTransactionDataDto) *response.Response {
//	// check if txn has been initially captured
//	// fetch processor data
//	processorData, err := c.repo.GetProcessorData(ctx, helpers.Map{"object": "transaction", "processor_ref": data.Id})
//	if err != nil { // if no record found, then we need not proceed with this request
//		return response.ServerError(err)
//	}
//
//	// get initial debit transaction
//	debitTransaction, err := c.repo.GetTransaction(ctx, helpers.Map{"id": processorData.ObjectRef})
//	if err != nil {
//		return response.ServerError(err)
//	}
//
//	// we only expect pending status
//	if debitTransaction.Status != string(constant.TransactionStatusPending) {
//		return response.BadRequest(message.ErrTransactionAlreadyProcessed)
//	}
//
//	// get source wallet
//	sourceWallet, err := c.getAndValidateWallet(ctx, data.AssetId, debitTransaction.SourceId)
//	if err != nil {
//		return response.ServerError(err)
//	}
//
//	// then we handle the destination wallet funding
//	creditResult := c.handleFireBlocksWalletToWalletFunding(ctx, data, sourceWallet.BalanceId, debitTransaction)
//	if creditResult.Error != nil {
//		return creditResult
//	}
//
//	// we update transaction to success then
//	completedAt := helpers.PointerTime(time.Now().UTC())
//	err = c.repo.UpdateTransactionByID(ctx, debitTransaction.Id, &models.Transaction{Status: string(constant.TransactionStatusSuccess), TxnHash: &data.TxHash, CompletedAt: completedAt})
//	if err != nil {
//		return response.ServerError(err)
//	}
//	debitTransaction.CompletedAt = completedAt
//	debitTransaction.TxnHash = &data.TxHash
//
//	// send debit transaction notification
//	go func() {
//		if err = c.sendCryptoTransactionNotification(ctx, debitTransaction, sourceWallet.BalanceId, data.Source.Name); err != nil {
//			c.log.Debug("unable to send debit transaction notification: ", err)
//			return
//		}
//	}()
//
//	return creditResult
//}

func (c *Core) handleFireblocksWalletToWalletCompleted(ctx context.Context, data *dtos.FireBlocksTransactionDataDto) *response.Response {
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

	// check if this is deposit instant fx of crypto to account and it is already completed
	if debitTransaction.Status == constants.TransactionStatusSuccess.ToString() && debitTransaction.Source == constants.TransactionSourceCryptoWallet && debitTransaction.TransactionType == constants.TransactionTypeBalanceInstantFX.ToString() {
		c.log.Debug("handleFireblocksWalletToWalletCompleted: for this instant fx transaction, now it is completed.")
		return response.Success(constant.Success, nil)
	}
	// we only expect pending status
	if debitTransaction.Status != string(constant.TransactionStatusPending) {
		return response.BadRequest(message.ErrTransactionAlreadyProcessed)
	}

	var creditResult *response.Response

	// it is crypto to account instant-fx type
	if strings.Contains(debitTransaction.TransactionType, string(constant.InstantFXString)) && data.Destination.Id == c.Config.FireblocksVaultaProviderReference {
		amountBigFloat, _ := helpers.CreateNewBigFloat(0).SetString(data.AmountInfo.NetAmount)

		// compare amounts
		tolerance := helpers.CreateNewBigFloat(0.000001) // 0.0001% tolerance
		difference := helpers.SubtractBigFloat(debitTransaction.FromAmount.Float, amountBigFloat)

		if difference.Abs(difference).Cmp(tolerance) > 0 {
			c.log.Debug("difference between debit and amount is greater than tolerance: ", difference.String())
			return response.ServerError(message.ErrSomethingWentWrong)
		}

		err = c.handleInstantFXSendToAccount(ctx, debitTransaction)
		if err != nil {
			return response.ServerError(err)
		}
		// TODO: update transaction status to incorporate stages in transaction lifecycle
		return response.Success(constant.Success, nil)
	} else {
		var sourceBalanceId uuid.UUID
		// get source wallet if it's not vaulta's fireblocks account
		// !!!: TODO: if the source wallet is vaulta fireblocks vault id, we need not validate the source wallet
		if data.Source.Id != c.Config.FireblocksVaultaProviderReference {
			sourceWallet, err := c.getAndValidateWallet(ctx, data.AssetId, debitTransaction.SourceId)
			if err != nil {
				return response.ServerError(err)
			}
			sourceBalanceId = sourceWallet.BalanceId
		} else {
			// get vaulta's main GL account for source currency
			glAccount, err := c.repo.GetSingleGlAccount(ctx, helpers.Map{
				"provider": constants.ProviderFireblocks,
				"currency": debitTransaction.FromCurrency,
				"slug":     fmt.Sprintf("%s-main", strings.ToLower(debitTransaction.FromCurrency)),
			})
			if err != nil {
				return response.ServerError(err)
			}
			sourceBalanceId = glAccount.BalanceId
		}

		// then we handle the destination wallet funding
		// TODO: this will also change, so as to factor in that the source wallet which is vaulta's fireblocks vault id does not have balance id
		// needs thorough testing
		creditResult = c.handleFireBlocksWalletToWalletFunding(ctx, data, sourceBalanceId, debitTransaction)
		if creditResult.Error != nil {
			return creditResult
		}

		// we update transaction to success then
		completedAt := helpers.PointerTime(time.Now().UTC())
		err = c.repo.UpdateTransactionByID(ctx, debitTransaction.Id, &models.Transaction{Status: string(constant.TransactionStatusSuccess), TxnHash: &data.TxHash, CompletedAt: completedAt})
		if err != nil {
			return response.ServerError(err)
		}
		// clear receipt cache
		if err = c.clearReceiptCache(ctx, debitTransaction.BusinessId, debitTransaction.Reference); err != nil {
			c.log.Debug(">>> handleFireblocksWalletToWalletCompleted: Clear Receipt Cache Error :%v", err)
		}
		debitTransaction.CompletedAt = completedAt
		debitTransaction.TxnHash = &data.TxHash

		// send debit transaction notification if source is not vaulta's fireblocks account
		if data.Source.Id != c.Config.FireblocksVaultaProviderReference {
			go func() {
				err = c.sendCryptoToCryptoSlackAlert(ctx, debitTransaction, constants.ProviderFireblocks.String())
				if err != nil {
					c.log.Debug("unable to send crypto to crypto slack alert: %v", err)
				}
				if err = c.sendCryptoTransactionNotification(ctx, debitTransaction, sourceBalanceId, data.Source.Name); err != nil {
					c.log.Debug("unable to send debit transaction notification: %v", err)
					return
				}
			}()
		}
		// create txn history data
		changeHistory := &models.ChangeHistory{
			BusinessId:  debitTransaction.BusinessId,
			ObjectRef:   "transaction",
			ObjectId:    debitTransaction.Id,
			Status:      constants.HistoryStatusCompleted.ToString(),
			Comment:     helpers.PointerString(constant.TransactionCompletedSuccessfully),
			SubmittedBy: constants.ProviderFireblocks.String(),
		}

		_, err = c.repo.CreateChangeHistory(ctx, changeHistory)
		if err != nil {
			c.log.Debug(">>>>> Error creating change history ; %v", err)
		}
	}

	return creditResult
}

func (c *Core) handleInstantFXSendToAccount(ctx context.Context, txn *models.Transaction) error {
	beneficiary, err := c.repo.GetBeneficiary(ctx, helpers.Map{"id": *txn.DestinationId, "business_id": txn.BusinessId, "currency": txn.ToCurrency})
	if err != nil {
		return err
	}
	// get destination provider from redis cache
	key := fmt.Sprintf("%s:%s:%s", constants.RedisKeyTransactionDestinationProvider, txn.ToCurrency, txn.Id.String())
	provider := c.redisService.GetValue(ctx, key)

	switch {
	case txn.ToCurrency == constants.CurrencyNGN.ToString() && provider == "":
		provider = constants.ProviderAnchor.String() // default to anchor
	}

	// ON SUCCESS - if it does, check that we have sufficient balance on anchor for the TO_AMOUNT on transactions object
	err = c.validateProviderBalance(ctx, "", txn.ToAmount, constants.Provider(provider))
	if err != nil {
		c.log.Error("failed to validateProviderBalance: %v", err)
		return err
	}

	// process transaction based on beneficiary payment method
	// ON SUCCESS - if it is, initiate anchor payout transaction - from main to beneficiary account
	if err = c.processSendAccountPayout(ctx, txn, provider, beneficiary); err != nil {
		c.log.Error("failed to processSendPayout: %v", err)
		return err
	}
	return nil
}

func (c *Core) handleFireblocksWalletToExternalCompleted(ctx context.Context, data *dtos.FireBlocksTransactionDataDto) *response.Response {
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

	var (
		sourceBalanceId uuid.UUID
		currency        string
		provider        = constants.ProviderFireblocks
	)
	amountBigFloat, _ := helpers.CreateNewBigFloat(0).SetString(data.AmountInfo.NetAmount)
	amount := models.BigFloat{Float: amountBigFloat}

	// it is account to external wallet instant-fx type
	if strings.Contains(debitTransaction.TransactionType, string(constant.InstantFXString)) && data.Source.Id == c.Config.FireblocksVaultaProviderReference {
		currency = debitTransaction.FromCurrency
		// get business' ngn account for source currency
		// it was NGN balance that was debited to lien
		account, err := c.repo.GetAccount(ctx, helpers.Map{"id": debitTransaction.SourceId, "business_id": debitTransaction.BusinessId, "currency": currency})
		if err != nil {
			c.log.Debug("get account failed: %v", err)
			return response.ServerError(err)
		}
		provider = constants.ProviderAnchor // we're assuming Anchor for now since the fromCurrency is NGN
		amount = debitTransaction.FromAmount
		sourceBalanceId = account.BalanceId
	} else {
		// get source wallet
		sourceWallet, err := c.getAndValidateWallet(ctx, data.AssetId, debitTransaction.SourceId)
		if err != nil {
			return response.ServerError(err)
		}
		currency = sourceWallet.DisplaySymbol
		sourceBalanceId = sourceWallet.BalanceId
	}

	// get gl main account
	glMainAccount, err := c.repo.GetSingleGlAccount(ctx, helpers.Map{"currency": currency, "slug": fmt.Sprintf("%s-main", strings.ToLower(currency)), "provider": provider})
	if err != nil {
		c.log.Debug("get gl main account failed: %v", err)
		return response.ServerError(err)
	}

	glMainBalance, err := c.findAndVerifyBalance(ctx, glMainAccount.BalanceId, 10)
	if err != nil {
		return response.ServerError(err)
	}

	// get fees breakdown from debit transaction
	glAccountSplits := []models.GlAccountSplit{
		{
			Amount:  amount,
			Balance: *glMainBalance,
		},
	}
	if debitTransaction.Fee > 0 {
		for _, breakdown := range debitTransaction.FeeBreakdown.Data {
			feeCurrency := breakdown.Currency.ToString()
			// get fees gl account
			glFeeAccount, err := c.repo.GetSingleGlAccount(ctx, helpers.Map{"currency": feeCurrency, "slug": fmt.Sprintf("%s-fees", strings.ToLower(feeCurrency)), "provider": breakdown.Provider})
			if err != nil {
				c.log.Debug("unable to get fees gl account: %+v", err)
				return response.ServerError(err)
			}

			glFeeBalance, err := c.findAndVerifyBalance(ctx, glFeeAccount.BalanceId, 10)
			if err != nil {
				c.log.Debug("unable to find and verify balance: %+v", err)
				return response.ServerError(err)
			}

			// since no error, we add to the glAccountSplits
			feeAmountFloat := models.BigFloat{Float: helpers.CreateNewBigFloat(breakdown.Fee)}
			glAccountSplits = append(glAccountSplits, models.GlAccountSplit{
				Amount:  feeAmountFloat,
				Balance: *glFeeBalance,
			})
		}
	}

	// credit GL account from lien
	if _, err = c.DebitLienToGl(ctx, sourceBalanceId, debitTransaction, glAccountSplits); err != nil {
		return response.ServerError(err)
	}

	// we update transaction to success then
	completedAt := helpers.PointerTime(time.Now().UTC())
	err = c.repo.UpdateTransactionByID(ctx, debitTransaction.Id, &models.Transaction{Status: string(constant.TransactionStatusSuccess), TxnHash: &data.TxHash, CompletedAt: completedAt})
	if err != nil {
		return response.ServerError(err)
	}
	// clear receipt cache
	if err = c.clearReceiptCache(ctx, debitTransaction.BusinessId, debitTransaction.Reference); err != nil {
		c.log.Debug(">>> handleFireblocksWalletToExternalCompleted: Clear Receipt Cache Error :%v", err)
	}
	debitTransaction.CompletedAt = completedAt
	debitTransaction.TxnHash = &data.TxHash

	// send debit transaction notification if source is not vaulta's fireblocks account
	if data.Source.Id != c.Config.FireblocksVaultaProviderReference {
		err = c.sendCryptoToCryptoSlackAlert(ctx, debitTransaction, constants.ProviderFireblocks.String())
		if err != nil {
			c.log.Debug("unable to send crypto to crypto slack alert: %v", err)
		}
		go func() {
			if err = c.sendCryptoTransactionNotification(ctx, debitTransaction, sourceBalanceId, data.Source.Name); err != nil {
				c.log.Debug("unable to send debit transaction notification: %v", err)
				return
			}
		}()
	} else {
		// it is instant-fx, and completed
		go func() {
			if err = c.sendInstantFXTransactionNotification(ctx, debitTransaction, sourceBalanceId, constant.NotificationTemplateInstantFXTransactionCompleted); err != nil {
				c.log.Debug("unable to send instant fx transaction notification: %v", err)
				return
			}
		}()
	}
	// create txn history data
	changeHistory := &models.ChangeHistory{
		BusinessId:  debitTransaction.BusinessId,
		ObjectRef:   "transaction",
		ObjectId:    debitTransaction.Id,
		Status:      constants.HistoryStatusCompleted.ToString(),
		Comment:     helpers.PointerString(constant.TransactionCompletedSuccessfully),
		SubmittedBy: constants.ProviderFireblocks.String(),
	}

	_, err = c.repo.CreateChangeHistory(ctx, changeHistory)
	if err != nil {
		c.log.Debug(">>>>> Error creating change history ; %v", err)
	}

	return response.Success(constant.Success, nil)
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

	err = c.processCryptoToAccountInstantFXDepositNewFlow(ctx, data)
	c.log.Debug("processCryptoToAccountInstantFXDepositNewFlow error: %v", err)
	if err == nil {
		return response.Success(constant.Success, nil)
	}

	c.log.Debug("processCryptoToAccountInstantFXDepositNewFlow failed: %v", err)

	// then we handle the destination wallet funding
	err = c.handleFireBlocksExternalToWalletFunding(ctx, data)
	if err != nil {
		return response.ServerError(err)
	}
	return response.Success(constant.Success, nil)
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
	sourceWallet, err := c.getAndValidateWallet(ctx, data.AssetId, debitTransaction.SourceId)
	if err != nil {
		return response.ServerError(err)
	}

	// update transaction to failed
	failureReason := fmt.Sprintf("fireblocks: %s", data.SubStatus)
	err = c.repo.UpdateTransactionByID(ctx, debitTransaction.Id, &models.Transaction{
		Status:        string(constant.TransactionStatusFailed),
		TxnHash:       &data.TxHash,
		FailureReason: &failureReason,
		CompletedAt:   helpers.PointerTime(time.Now().UTC()),
	})
	if err != nil {
		return response.ServerError(err)
	}
	// create txn history data
	changeHistory := &models.ChangeHistory{
		BusinessId:  debitTransaction.BusinessId,
		ObjectRef:   "transaction",
		ObjectId:    debitTransaction.Id,
		Status:      constants.HistoryStatusCompleted.ToString(),
		Comment:     helpers.PointerString(constant.TransactionCompletedSuccessfully),
		SubmittedBy: constants.ProviderFireblocks.String(),
	}

	_, err = c.repo.CreateChangeHistory(ctx, changeHistory)
	if err != nil {
		c.log.Debug(">>>>> Error creating change history ; %v", err)
	}
	// clear receipt cache
	if err = c.clearReceiptCache(ctx, debitTransaction.BusinessId, debitTransaction.Reference); err != nil {
		c.log.Debug(">>> handleFireblocksWalletToWalletFailed: Clear Receipt Cache Error :%v", err)
	}
	_, err = c.ReverseLienToBalance(ctx, sourceWallet.BalanceId, debitTransaction)
	if err != nil {
		return response.ServerError(err)
	}

	return response.Success(constant.Success, nil)
}

func (c *Core) getAndValidateWallet(ctx context.Context, assetId string, walletId uuid.UUID) (*models.CryptoWallet, error) {
	wallet, err := c.repo.GetCryptoWallet(ctx, helpers.Map{"id": walletId, "asset_id": assetId})
	if err != nil {
		return nil, err
	}

	if wallet.Status != constants.CryptoWalletStatusActive.String() {
		return nil, message.ErrInactiveCryptoWallet
	}

	return wallet, nil
}

// handleFireBlocksWalletToWalletFunding handles the wallet-to-wallet funding based on transaction gotten from fireblocks
func (c *Core) handleFireBlocksWalletToWalletFunding(ctx context.Context, data *dtos.FireBlocksTransactionDataDto, sourceBalanceId uuid.UUID, debitTxn *models.Transaction) *response.Response {
	sourceId := debitTxn.SourceId
	if data.Source.Id != c.Config.FireblocksVaultaProviderReference {
		// get source wallet
		sourceWallet, err := c.repo.GetCryptoWallet(ctx, helpers.Map{"asset_id": data.AssetId, "wallet_address": data.SourceAddress})
		if err != nil {
			return response.ServerError(err)
		}
		sourceId = sourceWallet.Id
	}

	// get destination wallet
	destinationWallet, err := c.repo.GetCryptoWallet(ctx, helpers.Map{"asset_id": data.AssetId, "wallet_address": data.DestinationAddress})
	if err != nil {
		return response.ServerError(err)
	}
	currency := destinationWallet.DisplaySymbol
	network := data.AssetType
	transactionType := constants.TransactionTypeCryptoWalletToWallet
	reference := helpers.GenerateTransactionReference(8, transactionType.ToString())
	buildNarration := func(narration string) *string {
		msg := fmt.Sprintf("Wallet Funding From %s to %s", data.Source.Name, data.Destination.Name)
		msg = fmt.Sprintf("%s - %s", msg, narration)
		return &msg
	}

	amountBigFloat, _ := new(big.Float).SetString(data.AmountInfo.NetAmount)
	amount := models.BigFloat{Float: amountBigFloat}
	destination := constants.TransactionSourceCryptoWallet
	// create credit txn with transaction data
	creditTransaction := &models.Transaction{
		BusinessId:      destinationWallet.BusinessId,
		Source:          constants.TransactionSourceCryptoWallet,
		SourceId:        sourceId,
		Reference:       reference,
		Channel:         constants.TransactionChannelApp.ToString(),
		Mode:            constants.TransactionModeCredit.ToString(),
		TransactionType: transactionType.ToString(),
		Status:          constants.TransactionStatusSuccess.ToString(),
		Destination:     &destination,
		DestinationId:   &destinationWallet.Id,
		FromAmount:      amount,
		FromCurrency:    currency,
		FromNetwork:     &network,
		ToAmount:        amount,
		ToCurrency:      currency,
		ToNetwork:       &network,
		Narration:       buildNarration(data.Note),
		FromAddress:     &data.SourceAddress,
		ToAddress:       &data.DestinationAddress,
		TxnHash:         &data.TxHash,
		FeeCurrency:     currency,
		CompletedAt:     helpers.PointerTime(time.Now().UTC()),
	}

	newCreditTxn, err := c.repo.CreateTransaction(ctx, creditTransaction)
	if err != nil {
		return response.ServerError(err)
	}
	// create processor data
	if _, err = c.repo.CreateProcessorData(ctx, &models.ProcessorData{
		Object:       "transaction",
		ObjectRef:    newCreditTxn.Id,
		Processor:    constants.ProviderFireblocks.String(),
		ProcessorRef: data.Id,
	}); err != nil {
		return response.ServerError(err)
	}

	// get fees breakdown from debit transaction
	var glAccountSplits []models.GlAccountSplit
	if debitTxn.Fee > 0 {
		for _, breakdown := range debitTxn.FeeBreakdown.Data {
			feeCurrency := breakdown.Currency.ToString()
			// get fees gl account
			glFeeAccount, err := c.repo.GetSingleGlAccount(ctx, helpers.Map{"currency": feeCurrency, "slug": fmt.Sprintf("%s-fees", strings.ToLower(feeCurrency)), "provider": breakdown.Provider})
			if err != nil {
				c.log.Debug("unable to get fees gl account: %+v", err)
				return response.ServerError(err)
			}

			glFeeBalance, err := c.findAndVerifyBalance(ctx, glFeeAccount.BalanceId, 10)
			if err != nil {
				c.log.Debug("unable to find and verify balance: %+v", err)
				return response.ServerError(err)
			}

			// since no error, we add to the glAccountSplits
			feeAmountFloat := models.BigFloat{Float: big.NewFloat(breakdown.Fee)}
			glAccountSplits = append(glAccountSplits, models.GlAccountSplit{
				Amount:  feeAmountFloat,
				Balance: *glFeeBalance,
			})
		}
	}

	if _, err = c.DebitLienToBalance(ctx, sourceBalanceId, destinationWallet.BalanceId, debitTxn, newCreditTxn, glAccountSplits); err != nil {
		c.log.Debug("unable to debit lien to balance: %+v", err)
		return response.ServerError(err)
	}

	// send crypto wallet funding notification
	if err = c.sendCryptoTransactionNotification(ctx, creditTransaction, destinationWallet.BalanceId, data.Source.Name); err != nil {
		return response.ServerError(err)
	}

	return response.Success(constant.Success, nil)
}

// handleFireBlocksExternalToWalletFunding handles the wallet funding from external sources based on transaction gotten from fireblocks
func (c *Core) handleFireBlocksExternalToWalletFunding(ctx context.Context, data *dtos.FireBlocksTransactionDataDto) error {
	// get destination wallet
	destinationWallet, err := c.repo.GetCryptoWallet(ctx, helpers.Map{"asset_id": data.AssetId, "wallet_address": data.DestinationAddress})
	if err != nil {
		return err
	}
	currency := destinationWallet.DisplaySymbol
	network := data.AssetType
	buildNarration := func(narration string) *string {
		msg := fmt.Sprintf("Wallet Funding From %s to %s", data.Source.Name, data.Destination.Name)
		msg = fmt.Sprintf("%s - %s", msg, narration)
		return &msg
	}
	amountBigFloat, _ := new(big.Float).SetString(data.AmountInfo.NetAmount)
	amount := models.BigFloat{Float: amountBigFloat}
	destination := constants.TransactionSourceCryptoWallet
	transactionType := constants.TransactionTypeCryptoWalletFunding
	reference := helpers.GenerateTransactionReference(8, transactionType.GetTag())

	// create credit txn with transaction data
	creditTransaction := &models.Transaction{
		BusinessId:      destinationWallet.BusinessId,
		Source:          constants.TransactionSourceCryptoWallet,
		DestinationId:   &destinationWallet.Id,
		Reference:       reference,
		Channel:         constants.TransactionChannelApp.ToString(),
		Mode:            constants.TransactionModeCredit.ToString(),
		TransactionType: transactionType.ToString(),
		Status:          constants.TransactionStatusSuccess.ToString(),
		Destination:     &destination,
		FromAmount:      amount,
		FromCurrency:    currency,
		FromNetwork:     &network,
		ToAmount:        amount,
		ToCurrency:      currency,
		ToNetwork:       &network,
		Narration:       buildNarration(data.Note),
		FromAddress:     &data.SourceAddress,
		ToAddress:       &data.DestinationAddress,
		TxnHash:         &data.TxHash,
		FeeCurrency:     currency,
		CompletedAt:     helpers.PointerTime(time.Now().UTC()),
	}

	newCreditTxn, err := c.repo.CreateTransaction(ctx, creditTransaction)
	if err != nil {
		return err
	}
	// create processor data
	if _, err = c.repo.CreateProcessorData(ctx, &models.ProcessorData{
		Object:       "transaction",
		ObjectRef:    newCreditTxn.Id,
		Processor:    constants.ProviderFireblocks.String(),
		ProcessorRef: data.Id,
	}); err != nil {
		return err
	}
	// get gl account
	glAccount, err := c.repo.GetSingleGlAccount(ctx, helpers.Map{"currency": destinationWallet.DisplaySymbol, "slug": fmt.Sprintf("%s-main", strings.ToLower(currency)), "provider": constants.ProviderFireblocks})
	if err != nil {
		return err
	}

	glBalance, err := c.findAndVerifyBalance(ctx, glAccount.BalanceId, 10)
	if err != nil {
		return err
	}

	// credit destination wallet from GL account
	if _, err = c.CreditBalanceFromGl(ctx, destinationWallet.BalanceId, newCreditTxn.Id, []models.GlAccountSplit{
		{
			Amount:  amount,
			Balance: *glBalance,
		},
	}, amount); err != nil {
		return err
	}

	// send crypto wallet funding notification
	if err = c.sendCryptoTransactionNotification(ctx, creditTransaction, destinationWallet.BalanceId, data.Source.Name); err != nil {
		return err
	}

	return nil
}

// send transaction notification
func (c *Core) sendCryptoTransactionNotification(ctx context.Context, txn *models.Transaction, sourceBalanceId uuid.UUID, senderName string) error {
	business, err := c.repo.GetBusiness(ctx, helpers.Map{"id": txn.BusinessId})
	if err != nil {
		return err
	}

	// get wallet balance
	balance, err := c.repo.GetBalanceById(ctx, sourceBalanceId)
	if err != nil {
		return err
	}

	content := helpers.Map{
		"amount":         helpers.FormatCryptoAsset(txn.FromCurrency, txn.FromAmount.Float),
		"currentBalance": helpers.FormatCryptoAsset(txn.FromCurrency, balance.AvailableBalance.Float),
		"network":        txn.FromNetwork,
		"mode":           txn.Mode,
		"type":           constants.TransactionType(txn.TransactionType).GetMappedString(),
		"narration":      txn.Narration,
		"senderName":     senderName,
		"asset":          txn.FromCurrency,
		"companyName":    business.CompanyName,
		"subject":        fmt.Sprintf("%s Transaction Notification", txn.FromCurrency),
		"txnTime":        helpers.FormatTime(*txn.CompletedAt, "Africa/Lagos"),
	}
	hashUrl := models.BuildBlockChainExplorerURL(c.Config.AppEnv, txn.TxnHash, constants.Network(*txn.FromNetwork))
	if hashUrl != nil {
		content["hashUrl"] = *hashUrl
	}
	emailUser := &models.NotificationUser{
		Email: business.Email,
	}
	return c.SendNotification(ctx, emailUser, constant.NotificationTemplateCryptoTransactionTransfer, content)
}

// GetTransactionsAnalytics gets transactions analytics
func (c *Core) GetTransactionsAnalytics(ctx context.Context, businessId uuid.UUID, baseCurrency constants.Currency, query *models.APIPagingDto) *response.Response {
	filter := map[string]interface{}{
		"business_id": businessId,
		"status":      constants.TransactionStatusSuccess.ToString(),
	}

	transactions, transactionsCount, err := c.repo.GetTransactionsByFilter(ctx, filter, query)
	if err != nil {
		return response.ServerError(err)
	}

	inflows := big.NewFloat(0)
	outflows := big.NewFloat(0)
	fees := 0.0

	// create a cache for exchange rates to avoid redundant DB calls
	exchangeRateCache := make(map[string]*models.SystemRate)
	floatAmount := func(amount *big.Float) float64 {
		amt, _ := amount.Float64()
		return amt
	}

	for _, transaction := range transactions {
		convertedAmount, err := c.convertAmountToBaseCurrency(ctx, transaction.FromAmount.Float, transaction.FromCurrency, exchangeRateCache, baseCurrency)
		if err != nil {
			c.log.Debug("failed to convert transaction amount - transaction_id: %v:::>> error: %v", transaction.Id, err)
			return response.ServerError(err)
		}

		// process fee conversion
		convertedFee, err := c.convertAmountToBaseCurrency(ctx, helpers.CreateNewBigFloat(transaction.Fee), transaction.FeeCurrency, exchangeRateCache, baseCurrency)
		if err != nil {
			c.log.Debug("failed to convert transaction amount - transaction_id: %v:::>> error: %v", transaction.Id, err)
			return response.ServerError(err)
		}

		// add analytics data based on transaction mode
		switch transaction.Mode {
		case constants.TransactionModeCredit.ToString():
			inflows = helpers.SumBigFloat(inflows, convertedAmount)
		case constants.TransactionModeDebit.ToString():
			outflows = helpers.SumBigFloat(outflows, convertedAmount)
		}
		fees += floatAmount(convertedFee)
	}

	return response.Success(constants.TransactionAnalyticsSuccessfullyFetched, dtos.TransactionsAnalytics{
		TotalInflows:         floatAmount(inflows),
		TotalOutflows:        floatAmount(outflows),
		TotalFees:            fees,
		NumberOfTransactions: transactionsCount,
		Currency:             baseCurrency,
	})
}

func (c *Core) GetTransactionReceipt(ctx context.Context, transactionId uuid.UUID, user *models.User) *response.Response {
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
	// get transaction
	txn, err := c.repo.GetTransaction(ctx, helpers.Map{"id": transactionId, "business_id": user.BusinessId})
	if err != nil {
		return response.ServerError(err)
	}

	formattedTimeZone := helpers.FormatTimeZone(constant.DefaultTimeZone)
	key := fmt.Sprintf("%s:%s:%s:%s", constants.RedisKeyTransactionReceipt, business.Id.String(), txn.Reference, formattedTimeZone)
	// check cache for existing receipt
	existingReceipt := c.redisService.GetValue(ctx, key)

	if len(existingReceipt) > 0 {
		// return existing receipt
		return response.Success(constant.ReceiptGeneratedSuccessfully, &dtos.ReceiptDto{Receipt: existingReceipt})
	}

	// else generate new receipt
	url, err := c.generateReceipt(ctx, txn, business)
	if err != nil {
		return response.ServerError(err)
	}
	// store new receipt to cache
	ttl, _ := time.ParseDuration(string(constant.TokenTtl720h)) // 1 month
	c.redisService.Set(ctx, key, url.Url, ttl)
	return response.Success(constant.ReceiptGeneratedSuccessfully, &dtos.ReceiptDto{Receipt: url.Url})
}

// convertAmountToBaseCurrency converts transaction amount to base currency
func (c *Core) convertAmountToBaseCurrency(ctx context.Context, amount *big.Float, fromCurrency string, cache map[string]*models.SystemRate, baseCurrency constants.Currency) (*big.Float, error) {
	// if it's the same as the fromCurrency, return as-is
	if fromCurrency == baseCurrency.ToString() {
		return amount, nil
	}

	// get cached exchange rate
	exchangeRate, err := c.getCachedExchangeRate(ctx, fromCurrency, baseCurrency.ToString(), cache)
	if err != nil {
		return nil, err
	}

	convertedAmount := calculateConversionAmount(exchangeRate, amount, constants.Currency(fromCurrency), baseCurrency)
	return convertedAmount, nil
}

// getCachedExchangeRate gets exchange rate with caching
func (c *Core) getCachedExchangeRate(ctx context.Context, fromCurrency, toCurrency string, cache map[string]*models.SystemRate) (*models.SystemRate, error) {
	cacheKey := fmt.Sprintf("%s_%s", fromCurrency, toCurrency)

	// check cache first if it exists
	if rate, exists := cache[cacheKey]; exists {
		return rate, nil
	}

	exchangeRate, err := c.repo.GetLatestExchangeRate(ctx, helpers.Map{
		"from_currency": fromCurrency,
		"to_currency":   toCurrency,
	})
	if err != nil {
		return nil, err
	}

	// let's cache the result
	cache[cacheKey] = exchangeRate
	return exchangeRate, nil
}

func calculateConversionAmount(rate *models.SystemRate, fromAmount *big.Float, fromCurrency, toCurrency constants.Currency) *big.Float {
	var toAmount = helpers.CreateNewBigFloat(0)
	exchangeRate := helpers.CreateNewBigFloat(rate.SystemRate)

	if fromCurrency == toCurrency {
		return fromAmount
	}

	if constants.Currency(rate.RateCurrency).HasMinor() {
		exchangeRate = helpers.DivideBigFloat(exchangeRate, helpers.CreateNewBigFloat(100)) // converting to major
	}

	// create toAmount based on exchange rate
	if fromCurrency.ToString() == rate.RateCurrency {
		toAmount = helpers.DivideBigFloat(fromAmount, exchangeRate)
	}

	if toCurrency.ToString() == rate.RateCurrency {
		toAmount = helpers.MultiplyBigFloat(fromAmount, exchangeRate)
	}

	if !toCurrency.HasMinor() { // we're not going to minor units
		toAmount = helpers.DivideBigFloat(toAmount, helpers.CreateNewBigFloat(100))
	}

	return toAmount
}

// processCryptoToAccountInstantFXDepositFlow handles crypto wallet to account instant-fx transactions
func (c *Core) processCryptoToAccountInstantFXDepositFlow(ctx context.Context, txn *models.Transaction) error {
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

// processCryptoToAccountInstantFXDepositNewFlow handles crypto wallet to account instant-fx transactions - new flow
func (c *Core) processCryptoToAccountInstantFXDepositNewFlow(ctx context.Context, data *dtos.FireBlocksTransactionDataDto) error {
	// check existing transaction with amount
	amountBigFloat, _ := helpers.CreateNewBigFloat(0).SetString(data.AmountInfo.NetAmount)
	amount := models.BigFloat{Float: amountBigFloat}

	// get destination wallet
	destinationWallet, err := c.repo.GetCryptoWallet(ctx, helpers.Map{"asset_id": data.AssetId, "wallet_address": data.DestinationAddress})
	if err != nil {
		return err
	}

	c.log.Debug("got here into processCryptoToAccountInstantFXDepositNewFlow")
	// we're searching for amounts up to the precision level set, here we compare amounts up to 2 dp
	txn, err := c.repo.GetTransactionCompareAmounts(ctx, helpers.Map{"source_id": destinationWallet.Id, "status": constant.TransactionStatusAwaitingDeposit}, "from_amount", amount, 2)
	if err != nil {
		return err
	}
	// send slack notification that deposit has been received in a crypto wallet
	err = c.sendCryptoFundingSlackAlert(ctx, txn, constants.ProviderFireblocks.String())
	if err != nil {
		c.log.Debug("unable to send crypto funding slack alert: ", err)
	}

	c.log.Debug("about checking getting crypto wallet details")
	sourceWallet, err := c.repo.GetCryptoWallet(ctx, helpers.Map{"id": txn.SourceId, "display_symbol": txn.FromCurrency, "network": *txn.FromNetwork})
	if err != nil {
		c.log.Debug(">>>>> ERROR GETTING CRYPTO WALLET: %v", err)
		return err // we're returning error 'cause it would also fail on external wallet funding, no need to continue
	}
	if sourceWallet.Status != constants.CryptoWalletStatusActive.String() {
		return message.ErrCryptoWalletNotActive
	}

	// check if transaction has expired
	if txn.ExpiresAt != nil && txn.ExpiresAt.Sub(time.Now().UTC()) < 0 {
		c.log.Debug("processCryptoToAccountInstantFXDepositNewFlow transaction has expired")
		c.log.Debug("transaction has expired")

		// set transaction status to failed
		failureReason := message.ErrTransactionExpired
		err = c.repo.UpdateTransactionByID(ctx, txn.Id, &models.Transaction{Status: constants.TransactionStatusFailed.ToString(), FailureReason: helpers.PointerString(failureReason.Error())})
		if err != nil {
			return err
		}
		// send notification to business
		if err = c.sendInstantFXTransactionNotification(ctx, txn, sourceWallet.BalanceId, constant.NotificationTemplateInstantFXTransactionFailed); err != nil {
			c.log.Debug("unable to send instant fx transaction notification: %v", err)
		}
		return message.ErrTransactionExpired
	}

	// credit business' lockedAmount/lien
	c.log.Debug("processCryptoToAccountInstantFXDepositNewFlow: crediting to lien")
	_, err = c.CreditToLien(ctx, sourceWallet.BalanceId, txn, txn.FromAmount)
	if err != nil {
		c.log.Debug("unable to credit to lien: %+v", err)
		return err
	}

	// send to account provider
	c.log.Debug("processCryptoToAccountInstantFXDepositNewFlow: sending to account provider")
	err = c.handleInstantFXSendToAccount(ctx, txn)
	if err != nil {
		c.log.Debug("handleInstantFXSendToAccount failed: %+v", err)
		return err
	}

	// update transaction status to pending
	return c.repo.UpdateTransactionByID(ctx, txn.Id, &models.Transaction{Status: constants.TransactionStatusPending.ToString()})
}

// receive crypto from user
// on externalToWallet webhook; credit lockedAmount(lien)
// send to anchor
// on anchor success webhook, call fireblocks wallet to wallet
// on anchor failure webhook, reverse lien to business balance
// on fireblocks success - debit lien to gl
