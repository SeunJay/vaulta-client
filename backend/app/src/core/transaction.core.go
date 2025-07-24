package core

import (
	"context"
	"errors"
	"fmt"
	"github.com/Vaulta-Inc/go-internals/integrations/banking"
	"math/big"
	"strings"
	"time"

	"github.com/Vaulta-Inc/go-internals/common/constants"
	"github.com/Vaulta-Inc/go-internals/common/helpers"
	"github.com/Vaulta-Inc/go-internals/models"
	"github.com/Vaulta-Inc/go-internals/response"
	"github.com/google/uuid"

	"backend.app/src/common/constant"
	"backend.app/src/common/message"
	"backend.app/src/dtos"
)

// GetAllTransactions gets multiple transactions with pagination
func (c *Core) GetAllTransactions(ctx context.Context, user *models.User, query *models.APIPagingDto) *response.Response {
	result, err := c.repo.GetAllTransactions(ctx, user.BusinessId, query)
	if err != nil {
		return response.ServerError(err)
	}

	return response.Success(constants.TransactionsSuccessfullyFetched, &dtos.TransactionsDtoResponse{
		Transactions: c.parseToTransactionsDto(result.Transactions),
		PageInfo:     result.PageInfo,
	})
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

	return response.Success(constants.TransactionSuccessfullyFetched, c.parseToTransactionDto(transaction))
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
	if data.Source.Type == "VAULT_ACCOUNT" && (data.Destination.Type == "INTERNAL_WALLET" || data.Destination.Type == "ONE_TIME_ADDRESS") {
		resp := c.handleFireblocksWalletToExternalCompleted(ctx, data)
		if resp.Error != nil {
			c.log.Error("handleFireblocksWalletToExternalCompleted error: %v", resp.Error)
		}
		return resp
	}

	// when it is external sources to wallet transfer
	if data.Source.Type == "UNKNOWN" && data.Destination.Type == "VAULT_ACCOUNT" {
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

func (c *Core) handleFireblocksWalletToWalletCompleted(ctx context.Context, data *dtos.FireBlocksTransactionDataDto) *response.Response {
	c.mu.Lock()
	defer c.mu.Unlock()
	// check if txn has been initially captured
	// fetch processor data
	processorData, err := c.repo.GetProcessorData(ctx, helpers.Map{"object": "transaction", "processor_ref": data.Id})
	if err != nil { // if no record found, then we need not proceed with this request
		return response.ServerError(err)
	}

	// get initial debit transaction with pending status
	debitTransaction, err := c.repo.GetTransaction(ctx, helpers.Map{"id": processorData.ObjectRef})
	if err != nil {
		return response.ServerError(err)
	}
	// check that the status is either pending or awaiting deposit(new)
	if debitTransaction.Status != string(constant.TransactionStatusPending) && debitTransaction.Status != string(constant.TransactionStatusNew) {
		return response.BadRequest(message.ErrTransactionNotFound)
	}

	var creditResult *response.Response

	if strings.Contains(debitTransaction.TransactionType, string(constant.InstantFXString)) {
		// we need to treat this for instant-fx flow;
		// vaulta's fireblock's main account was credited via instant-fx
		if data.Destination.Id == c.Config.FireblocksVaultaProviderReference {
			amountBigFloat, _ := helpers.CreateNewBigFloat(0).SetString(data.AmountInfo.NetAmount)

			// compare amounts
			tolerance := helpers.CreateNewBigFloat(0.000001) // 0.0001% tolerance
			difference := helpers.SubtractBigFloat(debitTransaction.FromAmount.Float, amountBigFloat)

			if difference.Abs(difference).Cmp(tolerance) > 0 {
				c.log.Debug("difference between debit and amount is greater than tolerance: ", difference.String())
				// this should just be discarded since it has already gone to our fireblocks wallet
				// else, we credit the destination normally
				return response.ServerError(message.ErrSomethingWentWrong)
			}

			resp := c.validateProviderBalance(ctx, c.Config.AnchorVaultaMasterAccount, "", debitTransaction.ToAmount, constants.ProviderAnchor)
			if resp != nil && resp.Error != nil {
				c.log.Error("failed to validateProviderBalance: ", resp.Error)
				return resp
			}
			debitAccount := &models.AccountDetail{
				ProviderReference: c.Config.AnchorVaultaMasterAccount,
				AccountType:       string(banking.AnchorAccountTypeDepositAccount),
			}

			beneficiary, err := c.repo.GetBeneficiary(ctx, helpers.Map{"id": *debitTransaction.DestinationId, "business_id": debitTransaction.BusinessId, "currency": debitTransaction.ToCurrency})
			if err != nil {
				return response.ServerError(err)
			}
			// process transaction based on beneficiary payment method
			// we need to flip the from_amount and currency with to_amount and currency
			debitTransaction.FromAmount = debitTransaction.ToAmount
			debitTransaction.FromCurrency = debitTransaction.ToCurrency
			if err = c.processSendPayout(ctx, debitTransaction, debitAccount, beneficiary); err != nil {
				c.log.Error("failed to processSendPayout: ", err)
				return response.ServerError(err)
			}

			// TODO: update transaction status to incorporate stages in transaction lifecycle
			updateTransaction := &models.Transaction{
				Status: string(constant.TransactionStatusInProgress),
			}
			err = c.repo.UpdateTransactionByID(ctx, debitTransaction.Id, updateTransaction)
			if err != nil {
				return response.ServerError(err)
			}
			return response.Success(constant.Success, nil)
		}

		// here, it is another instant-fx transaction whose external wallet address is found in our fireblocks workspace
		// get destination wallet
		destinationWallet, err := c.repo.GetCryptoWallet(ctx, helpers.Map{"provider_reference": data.Destination.Id, "asset_id": data.AssetId, "status": constants.CryptoWalletStatusActive.String()})
		if err != nil {
			return response.ServerError(err)
		}
		if destinationWallet.Status != constants.CryptoWalletStatusPNC.String() {
			return response.ServerError(message.ErrAccountRestricted)
		}

		// at this point, the source wallet balance will be the gl account ==> fireblocks to external wallet
		// get gl account for destination currency
		glAccount, err := c.repo.GetSingleGlAccount(ctx, helpers.Map{"currency": debitTransaction.ToCurrency, "slug": fmt.Sprintf("%s-main", strings.ToLower(debitTransaction.ToCurrency))})
		if err != nil {
			return response.ServerError(err)
		}

		// then we handle the destination wallet funding
		creditResult = c.handleFireBlocksWalletToWalletFunding(ctx, data, glAccount.BalanceId, debitTransaction)
		if creditResult.Error != nil {
			return creditResult
		}

		// we update transaction to success then
		completedAt := helpers.PointerTime(time.Now().UTC())
		err = c.repo.UpdateTransactionByID(ctx, debitTransaction.Id, &models.Transaction{Status: string(constant.TransactionStatusSuccess), TxnHash: &data.TxHash, CompletedAt: completedAt})
		if err != nil {
			return response.ServerError(err)
		}
		debitTransaction.CompletedAt = completedAt
		debitTransaction.TxnHash = &data.TxHash

		return response.Success(constant.Success, nil)
	} else {
		// get source wallet
		sourceWallet, err := c.getAndValidateWallet(ctx, data.AssetId, debitTransaction.SourceId)
		if err != nil {
			return response.ServerError(err)
		}

		// then we handle the destination wallet funding
		creditResult = c.handleFireBlocksWalletToWalletFunding(ctx, data, sourceWallet.BalanceId, debitTransaction)
		if creditResult.Error != nil {
			return creditResult
		}

		// we update transaction to success then
		completedAt := helpers.PointerTime(time.Now().UTC())
		err = c.repo.UpdateTransactionByID(ctx, debitTransaction.Id, &models.Transaction{Status: string(constant.TransactionStatusSuccess), TxnHash: &data.TxHash, CompletedAt: completedAt})
		if err != nil {
			return response.ServerError(err)
		}
		debitTransaction.CompletedAt = completedAt
		debitTransaction.TxnHash = &data.TxHash

		// send debit transaction notification
		go func() {
			if err = c.sendCryptoTransactionNotification(ctx, debitTransaction, sourceWallet, data.Source.Name); err != nil {
				c.log.Debug("unable to send debit transaction notification: ", err)
				return
			}
		}()
	}

	return creditResult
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
		sourceCurrency  string
		provider        = constants.ProviderFireblocks
		sourceWallet    *models.CryptoWallet //TODO: review
	)
	amountBigFloat, _ := helpers.CreateNewBigFloat(0).SetString(data.AmountInfo.NetAmount)
	amount := models.BigFloat{Float: amountBigFloat}

	// check if it is an instant fx transaction
	if strings.Contains(debitTransaction.TransactionType, string(constant.InstantFXString)) {
		// compare amounts
		tolerance := helpers.CreateNewBigFloat(0.000001) // 0.0001% tolerance
		difference := helpers.SubtractBigFloat(debitTransaction.ToAmount.Float, amountBigFloat)

		if difference.Abs(difference).Cmp(tolerance) < 1 {
			account, err := c.getAndValidateAccount(ctx, debitTransaction.SourceId, debitTransaction.FromCurrency)
			if err != nil {
				return response.ServerError(err)
			}
			sourceCurrency = account.Currency
			sourceBalanceId = debitTransaction.SourceId
			provider = constants.ProviderAnchor
		}
	} else {
		// get source wallet
		sourceWallet, err = c.getAndValidateWallet(ctx, data.AssetId, debitTransaction.SourceId)
		if err != nil {
			return response.ServerError(err)
		}
		sourceBalanceId = sourceWallet.BalanceId
		sourceCurrency = sourceWallet.DisplaySymbol
	}

	// get gl main account
	glMainAccount, err := c.repo.GetSingleGlAccount(ctx, helpers.Map{"currency": sourceCurrency, "slug": fmt.Sprintf("%s-main", strings.ToLower(sourceCurrency)), "provider": provider})
	if err != nil {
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
		var rate *models.SystemRate
		if debitTransaction.SystemRateId != nil {
			rate, err = c.repo.GetLatestExchangeRate(ctx, helpers.Map{"id": *debitTransaction.SystemRateId})
			if err != nil {
				return response.ServerError(err)
			}
		}
		for _, breakdown := range debitTransaction.FeeBreakdown.Data {
			feeAmountFloat := models.BigFloat{Float: helpers.CreateNewBigFloat(breakdown.Fee)}
			provider = breakdown.Provider

			// get fees gl account
			if strings.Contains(debitTransaction.TransactionType, string(constant.InstantFXString)) {
				if breakdown.Provider == constants.ProviderFireblocks {
					provider = constants.ProviderAnchor // since fee currency is NGN
					networkFeeConverted := calculateConversionAmount(rate, helpers.CreateNewBigFloat(breakdown.Fee), constants.Currency(debitTransaction.ToCurrency), constants.Currency(debitTransaction.FromCurrency))
					feeAmountFloat = models.BigFloat{Float: networkFeeConverted}
				}
			}
			glFeeAccount, err := c.repo.GetSingleGlAccount(ctx, helpers.Map{"currency": debitTransaction.FeeCurrency, "slug": fmt.Sprintf("%s-fees", strings.ToLower(debitTransaction.FeeCurrency)), "provider": provider})
			if err != nil {
				return response.ServerError(err)
			}

			glFeeBalance, err := c.findAndVerifyBalance(ctx, glFeeAccount.BalanceId, 10)
			if err != nil {
				return response.ServerError(err)
			}

			// since no error, we add to the glAccountSplits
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
	debitTransaction.CompletedAt = completedAt
	debitTransaction.TxnHash = &data.TxHash

	// TODO: send notification for instant-fx transaction

	if debitTransaction.TransactionType != constants.TransactionTypeDepositInstantFX.ToString() {
		// send debit transaction notification
		go func() {
			if err = c.sendCryptoTransactionNotification(ctx, debitTransaction, sourceWallet, data.Source.Name); err != nil {
				c.log.Debug("unable to send debit transaction notification: ", err)
				return
			}
		}()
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

	// check that the amount matches a pending instant-fx transaction
	amountBigFloat, _ := helpers.CreateNewBigFloat(0).SetString(data.AmountInfo.NetAmount)
	existingTransaction, err := c.repo.GetTransaction(ctx, helpers.Map{"from_amount": models.BigFloat{Float: amountBigFloat}, "from_currency": data.AssetType, "transaction_type": constants.TransactionTypeDepositInstantFX.ToString(), "status": constant.TransactionStatusPending})
	if err == nil {
		resp := c.handleProcessPayout(ctx, existingTransaction)
		if resp.Error == nil {
			return resp
		}
	}
	// if instant-fx branching fails, go ahead to still credit the wallet
	// then we handle the destination wallet funding
	err = c.handleFireBlocksExternalToWalletFunding(ctx, data)
	if err != nil {
		return response.ServerError(err)
	}
	return response.Success(constant.Success, nil)
}

func (c *Core) handleProcessPayout(ctx context.Context, existingTransaction *models.Transaction) *response.Response {
	anchorMasterAccount := c.Config.AnchorVaultaMasterAccount
	resp := c.validateProviderBalance(ctx, anchorMasterAccount, "", existingTransaction.ToAmount, constants.ProviderAnchor)
	if resp != nil && resp.Error != nil {
		c.log.Error("validateProviderBalance failed: %v", resp.Error)
		return resp
	}
	debitAccount := &models.AccountDetail{
		ProviderReference: anchorMasterAccount,
		AccountType:       string(banking.AnchorAccountTypeDepositAccount),
	}

	beneficiary, err := c.repo.GetBeneficiary(ctx, helpers.Map{"id": *existingTransaction.DestinationId, "business_id": existingTransaction.BusinessId, "currency": existingTransaction.ToCurrency})
	if err != nil {
		return response.ServerError(err)
	}
	// process transaction based on beneficiary payment method
	if err = c.processSendPayout(ctx, existingTransaction, debitAccount, beneficiary); err != nil {
		c.log.Error("failed to processSendPayout: ", err)
		return response.ServerError(err)
	}

	// TODO: update transaction status to incorporate stages in transaction lifecycle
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
	err = c.repo.UpdateTransactionByID(ctx, debitTransaction.Id, &models.Transaction{Status: string(constant.TransactionStatusFailed), TxnHash: &data.TxHash, FailureReason: &data.SubStatus})
	if err != nil {
		return response.ServerError(err)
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

func (c *Core) getAndValidateAccount(ctx context.Context, accountId uuid.UUID, currency string) (*models.Account, error) {
	account, err := c.repo.GetAccount(ctx, helpers.Map{"id": accountId, "currency": currency})
	if err != nil {
		return nil, err
	}

	if account.Status != constants.AccountStatusActive.ToString() {
		return nil, message.ErrAccountNotActive
	}
	if account.Status == constants.AccountStatusPND.ToString() {
		return nil, message.ErrAccountRestricted
	}

	return account, nil
}

// handleFireBlocksWalletToWalletFunding handles the wallet-to-wallet funding based on transaction gotten from fireblocks
func (c *Core) handleFireBlocksWalletToWalletFunding(ctx context.Context, data *dtos.FireBlocksTransactionDataDto, sourceCryptoWalletBalanceId uuid.UUID, debitTxn *models.Transaction) *response.Response {
	// get destination wallet
	destinationWallet, err := c.repo.GetCryptoWallet(ctx, helpers.Map{"asset_id": data.AssetId, "wallet_address": data.DestinationAddress})
	if err != nil {
		return response.ServerError(err)
	}

	var (
		sourceId    uuid.UUID
		feeCurrency = destinationWallet.DisplaySymbol
	)

	if strings.Contains(debitTxn.TransactionType, string(constant.InstantFXString)) {
		sourceId = debitTxn.SourceId
		feeCurrency = debitTxn.FromCurrency
	} else {
		// get source wallet
		sourceWallet, err := c.repo.GetCryptoWallet(ctx, helpers.Map{"asset_id": data.AssetId, "wallet_address": data.SourceAddress})
		if err != nil {
			return response.ServerError(err)
		}
		sourceId = sourceWallet.Id
	}

	txnType := constants.TransactionTypeCryptoWalletToWallet
	reference := helpers.GenerateTransactionReference(8, txnType.GetTag())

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
		Source:          debitTxn.Source,
		SourceId:        sourceId,
		Reference:       reference,
		Channel:         constants.TransactionChannelApp.ToString(),
		Mode:            constants.TransactionModeCredit.ToString(),
		TransactionType: constants.TransactionTypeCryptoWalletToWallet.ToString(),
		Status:          constants.TransactionStatusSuccess.ToString(),
		Destination:     &destination,
		DestinationId:   &destinationWallet.Id,
		FromAmount:      amount,
		FromCurrency:    destinationWallet.DisplaySymbol,
		FromNetwork:     debitTxn.FromNetwork,
		ToAmount:        amount,
		ToCurrency:      destinationWallet.DisplaySymbol,
		ToNetwork:       &data.AssetType,
		Narration:       buildNarration(data.Note),
		FromAddress:     &data.SourceAddress,
		ToAddress:       &data.DestinationAddress,
		TxnHash:         &data.TxHash,
		FeeCurrency:     feeCurrency,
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

	if _, err = c.DebitLienToBalance(ctx, sourceCryptoWalletBalanceId, destinationWallet.BalanceId, debitTxn, newCreditTxn, glAccountSplits); err != nil {
		c.log.Debug("unable to debit lien to balance: %+v", err)
		return response.ServerError(err)
	}

	// send crypto wallet funding notification
	if err = c.sendCryptoTransactionNotification(ctx, creditTransaction, destinationWallet, data.Source.Name); err != nil {
		return response.ServerError(err)
	}

	return response.Success(constant.Success, nil)
}

func (c *Core) buildGLSplitsOnTransaction(ctx context.Context, debitTxn *models.Transaction, currency string) ([]models.GlAccountSplit, error) {
	// get fees breakdown from debit transaction
	var glAccountSplits []models.GlAccountSplit
	if debitTxn.Fee > 0 {
		for _, breakdown := range debitTxn.FeeBreakdown.Data {
			currency := currency
			if breakdown.Provider == constants.ProviderFireblocks {
				currency = debitTxn.ToCurrency
			}
			// get fees gl account
			glFeeAccount, err := c.repo.GetSingleGlAccount(ctx, helpers.Map{"currency": currency, "slug": fmt.Sprintf("%s-fees", strings.ToLower(currency)), "provider": breakdown.Provider})
			if err != nil {
				c.log.Debug("unable to get fees gl account: %+v", err)
				return nil, err
			}

			glFeeBalance, err := c.findAndVerifyBalance(ctx, glFeeAccount.BalanceId, 10)
			if err != nil {
				c.log.Debug("unable to find and verify balance: %+v", err)
				return nil, err
			}

			// since no error, we add to the glAccountSplits
			feeAmountFloat := models.BigFloat{Float: helpers.CreateNewBigFloat(breakdown.Fee)}
			glAccountSplits = append(glAccountSplits, models.GlAccountSplit{
				Amount:  feeAmountFloat,
				Balance: *glFeeBalance,
			})
		}
	}
	return glAccountSplits, nil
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
	txnType := constants.TransactionTypeCryptoWalletFunding
	reference := helpers.GenerateTransactionReference(8, txnType.GetTag())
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
		DestinationId:   &destinationWallet.Id,
		Reference:       reference,
		Channel:         constants.TransactionChannelApp.ToString(),
		Mode:            constants.TransactionModeCredit.ToString(),
		TransactionType: constants.TransactionTypeCryptoWalletFunding.ToString(),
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
	if err = c.sendCryptoTransactionNotification(ctx, creditTransaction, destinationWallet, data.Source.Name); err != nil {
		return err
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
	hashUrl := c.buildBlockChainExplorerURL(c.Config.AppEnv, txn.TxnHash, constants.Network(*txn.FromNetwork))
	if hashUrl != nil {
		content["hashUrl"] = *hashUrl
	}
	emailUser := &models.NotificationUser{
		Email: business.Email,
	}
	return c.SendNotification(ctx, emailUser, constant.NotificationTemplateCryptoTransactionTransfer, content)
}

// GetTransactionsAnalytics gets transactions analytics
func (c *Core) GetTransactionsAnalytics(ctx context.Context, businessId uuid.UUID, query *models.APIPagingDto) *response.Response {
	filter := map[string]interface{}{
		"business_id": businessId,
		"status":      constants.TransactionStatusSuccess.ToString(),
	}

	transactions, transactionsCount, err := c.repo.GetTransactionsByFilter(ctx, filter, query)
	if err != nil {
		return response.ServerError(err)
	}

	inflows := helpers.CreateNewBigFloat(0)
	outflows := helpers.CreateNewBigFloat(0)
	fees := 0.0

	// create a cache for exchange rates to avoid redundant DB calls
	exchangeRateCache := make(map[string]*models.SystemRate)

	for _, transaction := range transactions {
		convertedAmount, err := c.convertAmountToNGN(ctx, transaction.FromAmount.Float, transaction.FromCurrency, exchangeRateCache)
		if err != nil {
			c.log.Debug("failed to convert transaction amount", "transaction_id", transaction.Id, "error", err)
			return response.ServerError(err)
		}

		// Process fee conversion
		convertedFee, err := c.convertFeeToNGN(ctx, transaction.Fee, transaction.FeeCurrency, transaction.FromCurrency, exchangeRateCache)
		if err != nil {
			c.log.Debug("failed to convert transaction fee", "transaction_id", transaction.Id, "error", err)
			return response.ServerError(err)
		}

		// add analytics data based on transaction mode
		switch transaction.Mode {
		case constants.TransactionModeCredit.ToString():
			inflows = helpers.SumBigFloat(inflows, convertedAmount)
		case constants.TransactionModeDebit.ToString():
			outflows = helpers.SumBigFloat(outflows, convertedAmount)
		}
		fees += convertedFee
	}

	floatAmount := func(amount *big.Float) float64 {
		amt, _ := amount.Float64()
		return amt
	}
	return response.Success(constants.TransactionAnalyticsSuccessfullyFetched, dtos.TransactionsAnalytics{
		TotalInflows:         floatAmount(inflows),
		TotalOutflows:        floatAmount(outflows),
		TotalFees:            fees,
		NumberOfTransactions: transactionsCount,
		Currency:             constants.CurrencyNGN,
	})
}

// convertAmountToNGN converts transaction amount to NGN
func (c *Core) convertAmountToNGN(ctx context.Context, amount *big.Float, fromCurrency string, cache map[string]*models.SystemRate) (*big.Float, error) {
	ngnCurrency := constants.CurrencyNGN.ToString()

	// if NGN, return as-is
	if fromCurrency == ngnCurrency {
		return amount, nil
	}

	// get cached exchange rate
	exchangeRate, err := c.getCachedExchangeRate(ctx, fromCurrency, ngnCurrency, cache)
	if err != nil {
		return nil, err
	}

	return calculateConversionAmount(exchangeRate, amount, constants.Currency(fromCurrency), constants.CurrencyNGN), nil
}

// convertFeeToNGN converts transaction fee to NGN
func (c *Core) convertFeeToNGN(ctx context.Context, fee float64, feeCurrency, transactionCurrency string, cache map[string]*models.SystemRate) (float64, error) {
	ngnCurrency := constants.CurrencyNGN.ToString()

	// if ngn, return as-is
	if feeCurrency == ngnCurrency {
		return fee, nil
	}
	// get exchange rate for fee
	convertFromCurrency := feeCurrency
	if feeCurrency == transactionCurrency {
		convertFromCurrency = transactionCurrency
	}

	exchangeRate, err := c.getCachedExchangeRate(ctx, convertFromCurrency, ngnCurrency, cache)
	if err != nil {
		return 0, err
	}

	convertedFee := calculateConversionAmount(exchangeRate, helpers.CreateNewBigFloat(fee), constants.Currency(convertFromCurrency), constants.CurrencyNGN)
	convertedFeeFloat, _ := convertedFee.Float64()
	return convertedFeeFloat, nil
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

type explorerBaseURLs struct {
	Testnet1 string `json:"testnet1"`
	Testnet2 string `json:"testnet2"`
	Mainnet  string `json:"mainnet"`
}

func getBLockChainExplorerURL() map[constants.Network]explorerBaseURLs {
	return map[constants.Network]explorerBaseURLs{
		constants.NetworkERC20: {
			Testnet1: "https://sepolia.etherscan.io/tx/",
			Mainnet:  "https://etherscan.io/tx/",
		},
		constants.NetworkTRC20: {
			Testnet1: "https://nile.tronscan.org/?_gl=1*1lk81pj*_ga*MTE1NjY1NzA1LjE3NDg0MjM2NjU.*_ga_TBLE5BZDE8*czE3NDg0MjM2NjUkbzEkZzEkdDE3NDg0MjQwMzIkajE2JGwwJGgw#/transaction/",
			Testnet2: "https://shasta.tronscan.org/?_gl=1*1lk81pj*_ga*MTE1NjY1NzA1LjE3NDg0MjM2NjU.*_ga_TBLE5BZDE8*czE3NDg0MjM2NjUkbzEkZzEkdDE3NDg0MjQwMzIkajE2JGwwJGgw#/",
			Mainnet:  "https://tronscan.org/#/transaction/",
		},
		constants.NetworkBEP20: {
			Testnet1: "https://testnet.bscscan.com/tx/",
			Mainnet:  "https://bscscan.com/tx/",
		},
	}
}
func (c *Core) buildBlockChainExplorerURL(appMode string, txHash *string, network constants.Network) *string {
	if txHash == nil {
		return nil
	}
	list := getBLockChainExplorerURL()
	urlObject, ok := list[network]
	if !ok {
		return nil
	}
	url := urlObject.Testnet1
	if appMode == "prod" {
		url = urlObject.Mainnet
	}
	res := fmt.Sprintf("%s%s", url, *txHash)
	return &res
}

func calculateConversionAmount(rate *models.SystemRate, fromAmount *big.Float, fromCurrency, toCurrency constants.Currency) *big.Float {
	var toAmount = helpers.CreateNewBigFloat(0)
	exchangeRate := helpers.CreateNewBigFloat(rate.SystemRate)
	// create toAmount based on exchange rate
	if fromCurrency.ToString() == rate.RateCurrency {
		toAmount = helpers.DivideBigFloat(fromAmount, exchangeRate)
	} else if toCurrency.ToString() == rate.RateCurrency {
		toAmount = helpers.MultiplyBigFloat(fromAmount, exchangeRate)
	}
	return toAmount
}

func (c *Core) parseToTransactionsDto(transactions []*models.Transaction) []*dtos.TransactionDto {
	var transactionsDto []*dtos.TransactionDto
	for _, transaction := range transactions {
		transactionsDto = append(transactionsDto, c.parseToTransactionDto(transaction))
	}
	return transactionsDto
}

func (c *Core) parseToTransactionDto(txn *models.Transaction) *dtos.TransactionDto {
	var hashUrl *string
	if txn.FromNetwork != nil {
		hashUrl = c.buildBlockChainExplorerURL(c.Config.AppEnv, txn.TxnHash, constants.Network(*txn.FromNetwork))
	}

	return &dtos.TransactionDto{
		Id:                        txn.Id,
		BusinessId:                txn.BusinessId,
		Source:                    txn.Source,
		Destination:               txn.Destination,
		SystemRateId:              txn.SystemRateId,
		Reference:                 txn.Reference,
		Channel:                   txn.Channel,
		Mode:                      txn.Mode,
		TransactionType:           constants.TransactionType(txn.TransactionType).GetMappedString(),
		Status:                    txn.Status,
		FromAmount:                txn.FromAmount,
		FromCurrency:              txn.FromCurrency,
		FromCurrencyHasMinor:      constants.Currency(txn.FromCurrency).HasMinor(),
		FromNetwork:               txn.FromNetwork,
		ToAmount:                  txn.ToAmount,
		ToCurrency:                txn.ToCurrency,
		ToCurrencyHasMinor:        constants.Currency(txn.ToCurrency).HasMinor(),
		ToNetwork:                 txn.ToNetwork,
		Fee:                       txn.Fee,
		FeeCurrency:               txn.FeeCurrency,
		FeeCurrencyHasMinor:       constants.Currency(txn.FeeCurrency).HasMinor(),
		Narration:                 txn.Narration,
		ToAccountType:             txn.ToAccountType,
		ToAccountName:             txn.ToAccountName,
		ToAccountNumber:           txn.ToAccountNumber,
		ToBankName:                txn.ToBankName,
		ToBankAddress:             txn.ToBankAddress,
		ToCountryCode:             txn.ToCountryCode,
		ToCountryAccountType:      txn.ToCountryAccountType,
		ToCountryTransferCodeType: txn.ToCountryTransferCodeType,
		ToCountryTransferCode:     txn.ToCountryTransferCode,
		ToIntlTransferCodeType:    txn.ToIntlTransferCodeType,
		ToIntlTransferCode:        txn.ToIntlTransferCode,
		PaymentMethod:             txn.PaymentMethod,
		RoutingNumber:             txn.RoutingNumber,
		SwiftCode:                 txn.SwiftCode,
		BankCode:                  txn.BankCode,
		SortCode:                  txn.SortCode,
		FromAccountType:           txn.FromAccountType,
		FromAccountName:           txn.FromAccountName,
		FromAccountNumber:         txn.FromAccountNumber,
		FromBankName:              txn.FromBankName,
		FromBankAddress:           txn.FromBankAddress,
		CurrentStage:              txn.CurrentStage,
		ExpiresAt:                 txn.ExpiresAt,
		CreatedAt:                 txn.CreatedAt,
		UpdatedAt:                 txn.UpdatedAt,
		CompletedAt:               txn.CompletedAt,
		FailureReason:             txn.FailureReason,
		FromAddress:               txn.FromAddress,
		ToAddress:                 txn.ToAddress,
		HashUrl:                   hashUrl,
		ExchangeRate:              txn.AgreedRate,
	}

}
