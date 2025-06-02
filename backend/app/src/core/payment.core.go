package core

import (
	"context"
	"encoding/json"
	"fmt"
	"math/big"
	"strconv"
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

// CryptoWalletToWalletTransfer initiates a new crypto wallet-to-wallet transfer
func (c *Core) CryptoWalletToWalletTransfer(ctx context.Context, data *dtos.CryptoWalletToWalletTransferDto, user *models.User, source *models.AuditSource) *response.Response {
	// get existing fee from redis. if not, throw an error
	fee, err := c.getCryptoWalletToWalletNetworkFeeFromRedis(ctx, data, user)
	if err != nil {
		c.log.Debug("failed to get fee from redis: %v", err)
		return response.ServerError(err)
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

	// get destination crypto wallet by wallet address and token
	destCryptoWallet, err := c.repo.GetCryptoWallet(ctx, helpers.Map{"wallet_address": data.WalletAddress, "display_symbol": data.Token.ToString()})
	if err != nil {
		return response.BadRequest(err)
	}

	// assert that only supported crypto tokens are allowed
	if err = data.Token.IsCryptoAndSupported(constants.Network(destCryptoWallet.Network)); err != nil {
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
	sourceCryptoWallet, err := c.repo.GetCryptoWallet(ctx, helpers.Map{"business_id": sourceBusiness.Id, "display_symbol": data.Token.ToString()})
	if err != nil {
		return response.ServerError(err)
	}

	// check also that source and destination networks are the same
	if sourceCryptoWallet.Network != destCryptoWallet.Network {
		c.log.Debug("source and destination networks are not the same")
		return response.BadRequest(message.ErrNetworkMismatch)
	}

	sourceBalance, err := c.findAndVerifyBalance(ctx, sourceCryptoWallet.BalanceId, 10)
	if err != nil {
		return response.ServerError(err)
	}
	numericBodyAmount := models.BigFloat{Float: big.NewFloat(data.Amount)}

	// let's ensure there is sufficient balance
	if sourceBalance.AvailableBalance.Float.Cmp(numericBodyAmount.Float) == -1 {
		c.log.Debug("insufficient internal ledger balance: %s", sourceBalance.AvailableBalance.String())
		return response.BadRequest(message.ErrInsufficientBalance)
	}

	// find asset details in supported assets, if not available, fail fast
	assetDetails, err := c.findSupportedAsset(ctx, data.Token.ToString(), sourceCryptoWallet.Network)
	if err != nil {
		return response.BadRequest(err)
	}

	// generate unique reference id for external transaction
	externalTrxRef := helpers.GenerateUniqueReferenceId(16)

	// set destination
	destination := models.TransactionDestination{
		Id:   destCryptoWallet.ProviderReference,
		Type: models.PeerTypeVaultAccount,
	}
	narration := fmt.Sprintf("Wallet Transfer to %s", destBusiness.Slug)
	if data.Narration != nil {
		narration = fmt.Sprintf("%s - %s", narration, *data.Narration)
		data.Narration = &narration
	}

	amount := models.BigFloat{Float: big.NewFloat(data.Amount)}

	// let's deduct total fees from the total amount
	amountAfterFees := models.BigFloat{Float: big.NewFloat(0)}
	amountFloat, _ := amount.Float64()
	amountAfterFees.Float.Sub(amount.Float, big.NewFloat(fee.Fee))

	transactionResponse, err := c.fireblocksService.TransferFundsFromVaultToVaultAccount(ctx, models.CreateVaultTransactionRequest{
		AssetID: assetDetails.LegacyId,
		Amount:  amountAfterFees.String(),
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
		TransactionType: constants.TransactionTypeCryptoWalletToWallet.ToString(),
		Status:          constants.TransactionStatusPending.ToString(),
		FromAddress:     &sourceCryptoWallet.WalletAddress,
		ToAddress:       &destCryptoWallet.WalletAddress,
		FromAmount:      amount,
		FromCurrency:    data.Token.ToString(),
		FromNetwork:     &network,
		ToAmount:        amount,
		ToCurrency:      data.Token.ToString(),
		ToNetwork:       &network,
		Narration:       data.Narration,
		Fee:             &fee.Fee,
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
	if _, err = c.DebitBalanceToLien(ctx, sourceCryptoWallet.BalanceId, &newDebitTxn, amountFloat); err != nil {
		return response.ServerError(err)
	}

	// add to audit log
	if err = c.logCryptoWalletTransactionCreated(ctx, user, data, sourceCryptoWallet.Id, source); err != nil {
		c.log.Debug(">>>>> ERROR ADDING CRYPTO WALLET TRANSACTION CREATED ACTION TO AUDIT LOG: %v", err)
	}

	return response.Success(constants.CryptoWalletTransactionSuccessfullyCreated, transaction)
}

func (c *Core) getTotalCryptoTransactionFees(ctx context.Context, token constants.Currency, amount float64, provider constants.Provider, transactionType constants.TransactionType) (float64, error) {
	transactionFees, err := c.calculateTransactionFees(ctx, token, transactionType, amount, &provider)
	if err != nil {
		return 0, err
	}

	var totalFees float64
	for _, fee := range transactionFees {
		totalFees += fee.FeeAmount
	}

	return totalFees, nil
}

func (c *Core) getCryptoWalletToWalletNetworkFeeFromRedis(ctx context.Context, data *dtos.CryptoWalletToWalletTransferDto, user *models.User) (*dtos.CryptoTransactionFeeResponseDto, error) {
	key := fmt.Sprintf("%s:%s:%s", constant.RedisKeyCryptoGetNetworkFee, user.BusinessId.String(), data.WalletAddress)
	var fee dtos.CryptoTransactionFeeResponseDto
	estimatedFee := c.redisService.GetValue(ctx, key)
	s := []byte(estimatedFee)
	err := json.Unmarshal(s, &fee)
	if err != nil {
		c.log.Debug("failed to unmarshal fee from json: %v", err)
		return nil, message.ErrSomethingWentWrong
	}

	// return stored fee
	return &fee, nil
}

func (c *Core) getCryptoWalletToExternalWalletNetworkFeeFromRedis(ctx context.Context, data *dtos.CryptoWalletToExternalWalletTransferDto, user *models.User) (*dtos.CryptoTransactionFeeResponseDto, error) {
	key := fmt.Sprintf("%s:%s:%s", constant.RedisKeyCryptoGetNetworkFee, user.BusinessId.String(), data.ExternalWalletId)
	var fee dtos.CryptoTransactionFeeResponseDto
	estimatedFee, err := c.redisService.JsonGet(ctx, key)
	if err != nil {
		c.log.Debug("failed to get fee from redis: %v", err)
		return nil, message.ErrSomethingWentWrong
	}
	if estimatedFee == nil {
		return nil, message.ErrNetworkFeeExpired
	}
	s := []byte(estimatedFee.(string))
	err = json.Unmarshal(s, &fee)
	if err != nil {
		c.log.Debug("failed to unmarshal fee from json: %v", err)
		return nil, message.ErrSomethingWentWrong
	}

	// return stored fee
	return &fee, nil
}

// CryptoWalletToExternalWalletTransfer initiates a new crypto wallet to external wallet transfer
func (c *Core) CryptoWalletToExternalWalletTransfer(ctx context.Context, data *dtos.CryptoWalletToExternalWalletTransferDto, user *models.User, source *models.AuditSource) *response.Response {
	// get existing fee from redis. if not, throw an error
	fee, err := c.getCryptoWalletToExternalWalletNetworkFeeFromRedis(ctx, data, user)
	if err != nil {
		c.log.Debug("failed to get fee from redis: %v", err)
		return response.ServerError(err)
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
	if err = data.Token.IsCryptoAndSupported(data.Network); err != nil {
		return response.BadRequest(err)
	}

	// using the token and network, search if we have the crypto wallet already created for business
	sourceCryptoWallet, err := c.repo.GetCryptoWallet(ctx, helpers.Map{"business_id": sourceBusiness.Id, "display_symbol": data.Token.ToString(), "network": data.Network.String()})
	if err != nil {
		return response.ServerError(err)
	}

	sourceBalance, err := c.findAndVerifyBalance(ctx, sourceCryptoWallet.BalanceId, 10)
	if err != nil {
		return response.ServerError(err)
	}
	numericBodyAmount := models.BigFloat{Float: big.NewFloat(data.Amount)}

	// let's ensure there is sufficient balance
	if sourceBalance.AvailableBalance.Float.Cmp(numericBodyAmount.Float) == -1 {
		c.log.Debug("insufficient internal ledger balance: %s", sourceBalance.AvailableBalance.String())
		return response.BadRequest(message.ErrInsufficientBalance)
	}

	// get matching external wallet by id
	externalWallet, err := c.repo.GetExternalWallet(ctx, helpers.Map{"id": data.ExternalWalletId, "currency": data.Token.ToString(), "network": data.Network.String()})
	if err != nil {
		return response.BadRequest(err)
	}

	// if externalWallet is not active, fail fast
	if externalWallet.Status != constants.ExternalWalletStatusActive.String() {
		return response.BadRequest(message.ErrExternalWalletNotActive)
	}

	// find asset details in supported assets, if not available, fail fast
	assetDetails, err := c.findSupportedAsset(ctx, data.Token.ToString(), data.Network.String())
	if err != nil {
		return response.BadRequest(err)
	}

	// generate unique reference id for external transaction
	externalTrxRef := helpers.GenerateUniqueReferenceId(16)

	// set destination
	destination := models.TransactionDestination{
		Type:           models.PeerTypeOneTimeAddress,
		OneTimeAddress: &models.TransactionOneTimeAddress{Address: externalWallet.WalletAddress},
	}
	narration := fmt.Sprintf("Wallet Transfer to %s", externalWallet.Slug)
	if data.Narration != nil {
		narration = fmt.Sprintf("%s - %s", narration, *data.Narration)
		data.Narration = &narration
	}

	amount := models.BigFloat{Float: big.NewFloat(data.Amount)}
	// let's deduct total fees from the total amount
	amountAfterFees := models.BigFloat{Float: big.NewFloat(0)}
	amountFloat, _ := amount.Float64()
	amountAfterFees.Float.Sub(amount.Float, big.NewFloat(fee.Fee))

	transactionResponse, err := c.fireblocksService.TransferFundsFromVaultToVaultAccount(ctx, models.CreateVaultTransactionRequest{
		AssetID: assetDetails.LegacyId,
		Amount:  amountAfterFees.String(),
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

	// create a transaction record internally - the debit first
	network := data.Network.String()
	newDebitTxn := models.Transaction{
		BusinessId:      sourceBusiness.Id,
		Source:          constants.TransactionSourceCryptoWallet,
		SourceId:        sourceCryptoWallet.Id,
		Destination:     &trxDestination,
		DestinationId:   &externalWallet.Id,
		Reference:       externalTrxRef,
		Channel:         constants.TransactionChannelApp.ToString(),
		Mode:            constants.TransactionModeDebit.ToString(),
		TransactionType: constants.TransactionTypeCryptoWalletFunding.ToString(),
		Status:          constants.TransactionStatusPending.ToString(),
		FromAddress:     &sourceCryptoWallet.WalletAddress,
		ToAddress:       &externalWallet.WalletAddress,
		FromAmount:      amount,
		FromCurrency:    data.Token.ToString(),
		FromNetwork:     &network,
		ToAmount:        amount,
		ToCurrency:      data.Token.ToString(),
		ToNetwork:       &network,
		Narration:       data.Narration,
		Fee:             &fee.Fee,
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
	if _, err = c.DebitBalanceToLien(ctx, sourceCryptoWallet.BalanceId, &newDebitTxn, amountFloat); err != nil {
		return response.ServerError(err)
	}

	// add to audit log
	if err = c.logCryptoWalletTransactionCreated(ctx, user, data, sourceCryptoWallet.Id, source); err != nil {
		c.log.Debug(">>>>> ERROR ADDING CRYPTO WALLET TRANSACTION CREATED ACTION TO AUDIT LOG: %v", err)
	}

	return response.Success(constants.CryptoWalletTransactionSuccessfullyCreated, transaction)
}

func (c *Core) GetCryptoWalletToWalletTransferFee(ctx context.Context, data *dtos.CryptoWalletToWalletTransferDto, user *models.User) *response.Response {
	// delete existing key on redis
	key := fmt.Sprintf("%s:%s:%s", constant.RedisKeyCryptoGetNetworkFee, user.BusinessId.String(), data.WalletAddress)
	err := c.redisService.Delete(ctx, key)
	if err != nil {
		c.log.Debug("unable to delete fee by key on redis: %v", err)
	}

	internalFees, err := c.getTotalCryptoTransactionFees(ctx, data.Token, data.Amount, constants.ProviderFireblocks, constants.TransactionTypeCryptoWalletToWallet)
	if err != nil {
		return response.ServerError(err)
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

	// using the token and network, search if we have the crypto wallet already created for business
	sourceCryptoWallet, err := c.repo.GetCryptoWallet(ctx, helpers.Map{"business_id": sourceBusiness.Id, "display_symbol": data.Token.ToString()})
	if err != nil {
		return response.ServerError(err)
	}

	// get destination crypto wallet by wallet address and token
	destCryptoWallet, err := c.repo.GetCryptoWallet(ctx, helpers.Map{"wallet_address": data.WalletAddress, "display_symbol": data.Token.ToString()})
	if err != nil {
		return response.BadRequest(err)
	}

	// assert that only supported crypto tokens are allowed
	if err = data.Token.IsCryptoAndSupported(constants.Network(destCryptoWallet.Network)); err != nil {
		return response.BadRequest(err)
	}

	// you cannot transfer to self
	if destCryptoWallet.BusinessId == user.BusinessId {
		c.log.Debug("destination wallet business_id is equal to source business_id")
		return response.BadRequest(message.ErrTransferToSelfNotAllowed)
	}

	// check also that source and destination networks are the same
	if sourceCryptoWallet.Network != destCryptoWallet.Network {
		c.log.Debug("source and destination networks are not the same")
		return response.BadRequest(message.ErrNetworkMismatch)
	}

	// find asset details in supported assets, if not available, fail fast
	assetDetails, err := c.findSupportedAsset(ctx, data.Token.ToString(), sourceCryptoWallet.Network)
	if err != nil {
		return response.BadRequest(err)
	}

	amount := models.BigFloat{Float: big.NewFloat(data.Amount)}
	// set destination
	destination := models.TransactionDestination{
		Id:   destCryptoWallet.ProviderReference,
		Type: models.PeerTypeVaultAccount,
	}
	estimatedFee, err := c.fireblocksService.EstimateTransactionFee(ctx, models.CreateVaultTransactionRequest{
		AssetID: assetDetails.LegacyId,
		Amount:  amount.String(),
		Source: models.TransactionSource{
			Id:   sourceCryptoWallet.ProviderReference,
			Type: models.PeerTypeVaultAccount,
		},
		Destination: destination,
	}, uuid.NewString())
	if err != nil {
		return response.ServerError(err)
	}

	networkFee, _ := strconv.ParseFloat(estimatedFee.Low.NetworkFee, 0)
	fee := dtos.CryptoTransactionFeeResponseDto{
		Fee:        internalFees,
		NetworkFee: networkFee,
	}
	feeBytes, err := json.Marshal(fee)
	if err != nil {
		return response.ServerError(message.ErrSomethingWentWrong)
	}
	// set key on redis
	duration := helpers.GetDurationFromTimeString(string(constants.ThirtySecondsTtl))

	err = c.redisService.Set(ctx, key, feeBytes, duration)
	if err != nil {
		c.log.Debug("network fee err: %v", err)
	}

	return response.Success(constants.CryptoNetworkFeeSuccessfullyFetched, fee)
}

func (c *Core) GetCryptoWalletToExternalFeeEstimate(ctx context.Context, data *dtos.CryptoWalletToExternalWalletTransferDto, user *models.User) *response.Response {
	// delete existing key on redis
	key := fmt.Sprintf("%s:%s:%s", constant.RedisKeyCryptoGetNetworkFee, user.BusinessId.String(), data.ExternalWalletId)
	err := c.redisService.Delete(ctx, key)
	if err != nil {
		c.log.Debug("unable to delete fee by key on redis: %v", err)
	}

	internalFees, err := c.getTotalCryptoTransactionFees(ctx, data.Token, data.Amount, constants.ProviderFireblocks, constants.TransactionTypeCryptoWalletToWallet)
	if err != nil {
		return response.ServerError(err)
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

	// using the token and network, search if we have the crypto wallet already created for business
	sourceCryptoWallet, err := c.repo.GetCryptoWallet(ctx, helpers.Map{"business_id": sourceBusiness.Id, "display_symbol": data.Token.ToString()})
	if err != nil {
		return response.ServerError(err)
	}

	// get matching external wallet by id
	externalWallet, err := c.repo.GetExternalWallet(ctx, helpers.Map{"id": data.ExternalWalletId, "currency": data.Token.ToString(), "network": data.Network.String()})
	if err != nil {
		return response.BadRequest(err)
	}

	// if externalWallet is not active, fail fast
	if externalWallet.Status != constants.ExternalWalletStatusActive.String() {
		return response.BadRequest(message.ErrExternalWalletNotActive)
	}

	// find asset details in supported assets, if not available, fail fast
	assetDetails, err := c.findSupportedAsset(ctx, data.Token.ToString(), sourceCryptoWallet.Network)
	if err != nil {
		return response.BadRequest(err)
	}

	amount := models.BigFloat{Float: big.NewFloat(data.Amount)}
	// set destination
	destination := models.TransactionDestination{
		Type:           models.PeerTypeOneTimeAddress,
		OneTimeAddress: &models.TransactionOneTimeAddress{Address: externalWallet.WalletAddress},
	}
	estimatedFee, err := c.fireblocksService.EstimateTransactionFee(ctx, models.CreateVaultTransactionRequest{
		AssetID: assetDetails.LegacyId,
		Amount:  amount.String(),
		Source: models.TransactionSource{
			Id:   sourceCryptoWallet.ProviderReference,
			Type: models.PeerTypeVaultAccount,
		},
		Destination: destination,
	}, uuid.NewString())
	if err != nil {
		return response.ServerError(err)
	}

	// set key on redis
	networkFee, _ := strconv.ParseFloat(estimatedFee.Low.NetworkFee, 64)
	fee := dtos.CryptoTransactionFeeResponseDto{
		Fee:        internalFees,
		NetworkFee: networkFee,
	}
	duration := helpers.GetDurationFromTimeString(string(constants.ThirtySecondsTtl))

	err = c.redisService.Set(ctx, key, fee, duration)
	if err != nil {
		c.log.Debug("network fee err: %v", err)
	}

	return response.Success(constants.CryptoNetworkFeeSuccessfullyFetched, fee)
}
