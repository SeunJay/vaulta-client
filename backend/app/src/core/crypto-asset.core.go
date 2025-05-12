package core

import (
	"context"
	"errors"
	"math/big"
	"sync"

	"github.com/google/uuid"

	"backend.app/src/common/message"
	"backend.app/src/dtos"
	"github.com/Vaulta-Inc/go-internals/common/constants"
	"github.com/Vaulta-Inc/go-internals/common/helpers"
	"github.com/Vaulta-Inc/go-internals/models"
	"github.com/Vaulta-Inc/go-internals/response"
)

// CreateCryptoWallet creates a new crypto wallet
func (c *Core) CreateCryptoWallet(ctx context.Context, data *dtos.CreateCryptoWalletDto, user *models.User, source *models.AuditSource) *response.Response {
	// check if business id exists on record
	business, err := c.repo.GetBusiness(ctx, helpers.Map{"id": user.BusinessId})
	if err != nil {
		return response.ServerError(err)
	}
	// confirm that business has been activated
	if business.Status != constants.BusinessStatusActive.ToString() {
		return response.BadRequest(message.ErrBusinessNotActive)
	}

	// assert that only supported crypto tokens are allowed
	if err = data.Token.IsCryptoAndSupported(data.Network); err != nil {
		return response.BadRequest(err)
	}

	// check if we already have this created on db
	cryptoWallet, err := c.repo.GetCryptoWallet(ctx, helpers.Map{"business_id": user.BusinessId, "display_symbol": data.Token.ToString(), "network": data.Network.String()})
	if err != nil && !errors.Is(err, message.ErrCryptoWalletNotFound) {
		return response.ServerError(err)
	}

	if cryptoWallet != nil {
		return response.BadRequest(message.ErrCryptoWalletExists)
	}

	// find asset details in supported assets
	assetDetails, err := c.findSupportedAsset(ctx, data.Token.ToString(), data.Network.String())
	if err != nil {
		return response.BadRequest(err)
	}

	// create vault account and wallet
	vaultAccount, err := c.createVaultAccount(ctx, business.CompanyName)
	if err != nil {
		return response.ServerError(err)
	}

	// create a vault wallet based on the request
	if err = c.createWalletIfNotExists(ctx, vaultAccount.Id, assetDetails.LegacyId); err != nil {
		return response.ServerError(err)
	}

	// we want to ensure businesses create only one deposit address per wallet, at least for now
	depositAddress, err := c.getOrCreateDepositAddress(ctx, vaultAccount.Id, assetDetails.LegacyId, business)
	if err != nil {
		return response.ServerError(err)
	}

	// let's create a balance object for crypto wallet
	balanceId, err := c.createBalance(ctx, data.Token, data.Token.HasMinor(), user, source)
	if err != nil {
		return response.ServerError(err)
	}
	c.log.Debug(">>>>> CREATED BALANCE-ID FOR CRYPTO WALLET: %s", balanceId)

	// build and save a crypto wallet object
	cryptoWallet, err = c.buildAndSaveCryptoWallet(ctx, balanceId, user, vaultAccount.Id, *assetDetails, depositAddress, data.Network.String())
	if err != nil {
		return response.ServerError(err)
	}

	// add to audit log
	if err = c.logCryptoWalletCreated(ctx, user, data, cryptoWallet.Id, source); err != nil {
		c.log.Debug(">>>>> ERROR ADDING CRYPTO WALLET CREATED ACTION TO AUDIT LOG: %v", err)
	}

	return response.Success(constants.CryptoWalletSuccessfullyCreated, cryptoWallet)
}

func (c *Core) GetCryptoWallets(ctx context.Context, user *models.User, query *models.APIPagingDto) *response.Response {
	result, err := c.repo.GetAllCryptoWallets(ctx, user.BusinessId, query)
	if err != nil {
		return response.ServerError(err)
	}

	walletsWithBalances := make([]*dtos.CryptoWalletResponseDto, 0, len(result.CryptoWallets))

	var (
		wg sync.WaitGroup
		mu sync.Mutex
	)

	for _, wallet := range result.CryptoWallets {
		wg.Add(1)

		// create a localized copy of wallet
		currentWallet := wallet

		// fetch balance for each crypto wallet
		go func() {
			defer wg.Done()

			walletWithBalance, err := c.fetchCryptoWalletWithBalance(ctx, currentWallet)
			if err != nil {
				c.log.Debug("Error fetching balance for wallet %s: %v", currentWallet.Id, err)
				return
			}

			mu.Lock()
			walletsWithBalances = append(walletsWithBalances, walletWithBalance)
			mu.Unlock()
		}()
	}

	// wait for all goroutines
	wg.Wait()

	// let's update the pagination count based on the final results
	result.PageInfo.TotalCount = int64(len(walletsWithBalances))
	results := dtos.CryptoWalletsResponseDto{
		CryptoWallets: walletsWithBalances,
		PageInfo:      result.PageInfo,
	}

	return response.Success(constants.CryptoWalletsSuccessfullyFetched, results)
}

// GetSingleCryptoWallet gets a single crypto wallet by its id
func (c *Core) GetSingleCryptoWallet(ctx context.Context, cryptoWalletId uuid.UUID, user *models.User, source *models.AuditSource) *response.Response {
	cryptoWallet, err := c.repo.GetCryptoWallet(ctx, helpers.Map{"id": cryptoWalletId, "business_id": user.BusinessId})
	if err != nil {
		return response.ServerError(err)
	}

	// allow creating an internal ledger balance if not yet created for this wallet
	if cryptoWallet.BalanceId == uuid.Nil {
		currency := constants.Currency(cryptoWallet.DisplaySymbol)
		// let's create a balance object for crypto wallet
		balanceId, err := c.createBalance(ctx, currency, currency.HasMinor(), user, source)
		if err != nil {
			return response.ServerError(err)
		}
		c.log.Debug(">>>>> CREATED BALANCE-ID FOR CRYPTO WALLET: %s", balanceId)
		cryptoWallet.BalanceId = *balanceId

		err = c.repo.UpdateCryptoWalletByID(ctx, cryptoWalletId, helpers.Map{"balance_id": cryptoWallet.BalanceId})
		if err != nil {
			return response.ServerError(err)
		}
	}
	cryptoWalletWithBalance, err := c.fetchCryptoWalletWithBalance(ctx, cryptoWallet)
	if err != nil {
		return response.ServerError(err)
	}
	return response.Success(constants.CryptoWalletSuccessfullyFetched, cryptoWalletWithBalance)
}

// fetchCryptoWalletWithBalance retrieves wallet details with balance from Fireblocks
func (c *Core) fetchCryptoWalletWithBalance(ctx context.Context, cryptoWallet *models.CryptoWallet) (*dtos.CryptoWalletResponseDto, error) {
	// fetch the balance from fireblocks
	vaultAssetBalance, err := c.fireblocksService.GetVaultAssetBalance(
		ctx,
		cryptoWallet.ProviderReference,
		cryptoWallet.AssetId,
		uuid.NewString(),
	)
	if err != nil {
		return nil, err
	}

	// extract to balance dto
	balance := dtos.Balance{
		Total:        models.BigFloat{Float: helpers.GetBigFloatFromString(vaultAssetBalance.Total)},
		Balance:      models.BigFloat{Float: helpers.GetBigFloatFromString(vaultAssetBalance.Balance)},
		LockedAmount: models.BigFloat{Float: helpers.GetBigFloatFromString(vaultAssetBalance.LockedAmount)},
		Available:    models.BigFloat{Float: helpers.GetBigFloatFromString(vaultAssetBalance.Available)},
		Pending:      models.BigFloat{Float: helpers.GetBigFloatFromString(vaultAssetBalance.Pending)},
	}

	// build response dto
	result := &dtos.CryptoWalletResponseDto{
		Id:                cryptoWallet.Id,
		BusinessId:        cryptoWallet.BusinessId,
		BalanceId:         cryptoWallet.BalanceId,
		ProviderReference: cryptoWallet.ProviderReference,
		AssetId:           cryptoWallet.AssetId,
		Provider:          cryptoWallet.Provider,
		WalletAddress:     cryptoWallet.WalletAddress,
		DisplayName:       cryptoWallet.DisplayName,
		DisplaySymbol:     cryptoWallet.DisplaySymbol,
		Network:           cryptoWallet.Network,
		Status:            cryptoWallet.Status,
		Balance:           balance,
		CreatedAt:         cryptoWallet.CreatedAt,
		UpdatedAt:         cryptoWallet.UpdatedAt,
	}

	return result, nil
}

// findSupportedAsset finds asset details from supported assets
func (c *Core) findSupportedAsset(ctx context.Context, token, network string) (*models.AssetDetails, error) {
	deprecated := false
	supportedAssetsPaginated, err := c.fireblocksService.GetSupportedAssetsPaginated(ctx, &models.GetPagedSupportedAssetsRequest{
		Symbol:     &token,
		Deprecated: &deprecated, // we only want to deal with non-deprecated assets
	}, uuid.NewString())
	if err != nil {
		return nil, err
	}

	// let's build a map for a faster lookup
	assetByStandard := make(map[string]models.AssetDetails)
	for _, asset := range supportedAssetsPaginated.Data {
		for _, standard := range asset.Onchain.Standards {
			assetByStandard[standard] = asset
		}
	}

	// get the record that matches the token and network type from supported assets list
	assetDetails, found := assetByStandard[network]
	if !found {
		// we don't want to continue when the asset is not supported
		return nil, message.ErrCryptoAssetNotSupported
	}

	return &assetDetails, nil
}

// createVaultAccount creates a vault account on fireblocks
func (c *Core) createVaultAccount(ctx context.Context, companyName string) (*models.VaultAccount, error) {
	vaultAccount, err := c.fireblocksService.CreateVaultAccount(ctx, models.CreateVaultAccountRequest{
		Name: companyName,
	}, uuid.NewString())
	return vaultAccount, err
}

// createWalletIfNotExists creates a wallet if it doesn't exist, on fireblocks
func (c *Core) createWalletIfNotExists(ctx context.Context, vaultAccountId, assetId string) error {
	_, err := c.fireblocksService.CreateVaultWallet(ctx, vaultAccountId, assetId, models.CreateVaultWalletRequest{}, uuid.NewString())
	if err != nil && !errors.As(err, &message.ErrAssetWalletAlreadyExists) {
		return err
	}
	// wallet already exists, continue
	return nil
}

// getOrCreateDepositAddress gets or creates a deposit address on fireblocks
func (c *Core) getOrCreateDepositAddress(ctx context.Context, vaultAccountId, assetId string, business *models.Business) (*models.DepositAddress, error) {
	assetDepositAddresses, err := c.fireblocksService.GetAssetDepositAddressesPaginated(ctx, vaultAccountId, assetId, nil, uuid.NewString())
	if err != nil {
		return nil, err
	}

	var depositAddress models.DepositAddress

	// if no existing deposit address, we create one
	if len(assetDepositAddresses.Addresses) == 0 {
		newAddress, err := c.fireblocksService.CreateAssetDepositAddress(ctx, vaultAccountId, assetId, models.CreateAssetDepositAddressRequest{
			Description:   business.CompanyName,
			CustomerRefId: business.Id.String(),
		}, uuid.NewString())
		if err != nil {
			return nil, err
		}

		depositAddress = models.DepositAddress{
			Address:           newAddress.Address,
			LegacyAddress:     newAddress.LegacyAddress,
			EnterpriseAddress: newAddress.EnterpriseAddress,
			Bip44AddressIndex: newAddress.Bip44AddressIndex,
		}
	} else {
		// we expect there to be ONLY one deposit address in this wallet
		depositAddress = assetDepositAddresses.Addresses[0]
	}

	return &depositAddress, nil
}

// buildAndSaveCryptoWallet builds and saves a crypto wallet
func (c *Core) buildAndSaveCryptoWallet(ctx context.Context, balanceId *uuid.UUID, user *models.User, providerReference string, assetDetails models.AssetDetails, depositAddress *models.DepositAddress, network string) (*models.CryptoWallet, error) {

	var legacyAddress *string
	if depositAddress.LegacyAddress != "" {
		legacyAddress = &depositAddress.LegacyAddress
	}

	cryptoWallet := &models.CryptoWallet{
		BusinessId:        user.BusinessId,
		BalanceId:         *balanceId,
		ProviderReference: providerReference,
		AssetId:           assetDetails.LegacyId,
		Provider:          constants.ProviderFireblocks.String(),
		WalletAddress:     depositAddress.Address,
		LegacyAddress:     legacyAddress,
		DisplayName:       assetDetails.DisplayName,
		DisplaySymbol:     assetDetails.DisplaySymbol,
		Network:           network,
		Status:            constants.CryptoWalletStatusActive.String(),
	}

	cryptoWallet, err := c.repo.CreateCryptoWallet(ctx, cryptoWallet)
	if err != nil {
		return nil, err
	}
	return cryptoWallet, nil
}

// TransferCryptoFunds creates a new crypto wallet
func (c *Core) TransferCryptoFunds(ctx context.Context, data *dtos.TransferCryptoFundsDto, user *models.User, source *models.AuditSource) *response.Response {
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

	// find asset details in supported assets, if not available, fail fast
	assetDetails, err := c.findSupportedAsset(ctx, data.Token.ToString(), data.Network.String())
	if err != nil {
		return response.BadRequest(err)
	}

	// using the token and network, search if we have the crypto wallet already created for business
	sourceCryptoWallet, err := c.repo.GetCryptoWallet(ctx, helpers.Map{"business_id": sourceBusiness.Id, "display_symbol": data.Token.ToString(), "network": data.Network.String()})
	if err != nil {
		return response.ServerError(err)
	}

	// confirm from the internal ledger that there is enough balance
	if sourceCryptoWallet.BalanceId == uuid.Nil {
		c.log.Debug("source crypto wallet balance id is nil")
		return response.BadRequest(message.ErrSomethingWentWrong)
	}
	sourceBalance, err := c.GetBalanceByID(ctx, sourceCryptoWallet.BalanceId)
	if err != nil {
		return response.ServerError(err)
	}
	numericBodyAmount := models.BigFloat{Float: big.NewFloat(data.Amount)}

	// let's ensure there is sufficient balance
	if sourceBalance.AvailableBalance.Float.Cmp(numericBodyAmount.Float) == -1 {
		c.log.Debug("insufficient internal ledger balance: %s", sourceBalance.AvailableBalance.String())
		return response.BadRequest(message.ErrInsufficientBalance)
	}

	// generate unique reference id for external transaction
	externalTrxRef := helpers.GenerateUniqueReferenceId(16)

	var (
		destination     models.TransactionDestination
		destinationId   *uuid.UUID
		transactionType = constants.TransactionTypeCryptoInternal
	)

	if data.DestinationBusinessId != nil {
		// you cannot transfer to self
		if *data.DestinationBusinessId == user.BusinessId {
			c.log.Debug("destination business_id is equal to source business_id")
			return response.BadRequest(message.ErrTransferToSelfNotAllowed)
		}
		// get destination business details
		destBusiness, err := c.repo.GetBusiness(ctx, helpers.Map{"id": data.DestinationBusinessId})
		if err != nil {
			return response.BadRequest(err)
		}

		// using the token and network, search if we have the crypto wallet already created for destination business
		destCryptoWallet, err := c.repo.GetCryptoWallet(ctx, helpers.Map{"business_id": destBusiness.Id, "display_symbol": data.Token.ToString(), "network": data.Network.String()})
		if err != nil {
			return response.ServerError(err)
		}

		// set destination id and destination
		destinationId = &destCryptoWallet.Id
		destination = models.TransactionDestination{
			Id:   destCryptoWallet.ProviderReference,
			Type: models.PeerTypeVaultAccount,
		}
	}

	if data.ExternalWalletId != nil {
		// get matching external wallet by id
		externalWallet, err := c.repo.GetExternalWallet(ctx, helpers.Map{"id": *data.ExternalWalletId, "currency": data.Token.ToString(), "network": data.Network.String()})
		if err != nil {
			return response.BadRequest(err)
		}
		// set destination id and destination
		destinationId = &externalWallet.Id
		destination = models.TransactionDestination{
			Type:           models.PeerTypeInternalWallet,
			OneTimeAddress: &models.TransactionOneTimeAddress{Address: externalWallet.WalletAddress},
		}
		transactionType = constants.TransactionTypeCryptoExternal
	}

	amount := models.BigFloat{Float: big.NewFloat(data.Amount)}
	transactionResponse, err := c.fireblocksService.TransferFundsFromVaultToVaultAccount(ctx, models.CreateVaultTransactionRequest{
		AssetID: assetDetails.LegacyId,
		Amount:  amount.String(),
		Source: models.TransactionSource{
			Id:   sourceCryptoWallet.ProviderReference,
			Type: models.PeerTypeVaultAccount,
		},
		Destination:  destination,
		Note:         data.Narration,
		ExternalTxId: &externalTrxRef,
	}, uuid.NewString())
	if err != nil {
		return response.ServerError(err)
	}
	trxDestination := constants.TransactionSourceCryptoWallet

	// create a transaction record internally - the debit first
	network := data.Network.String()
	internalTransaction := models.Transaction{
		BusinessId:      sourceBusiness.Id,
		Source:          constants.TransactionSourceCryptoWallet,
		SourceId:        sourceCryptoWallet.Id,
		Destination:     &trxDestination,
		DestinationId:   destinationId,
		Reference:       externalTrxRef,
		Channel:         constants.TransactionChannelCrypto.ToString(),
		Mode:            constants.TransactionModeDebit.ToString(),
		TransactionType: transactionType.ToString(),
		Status:          constants.TransactionStatusPending.ToString(),
		FromAmount:      amount,
		FromCurrency:    data.Token.ToString(),
		FromNetwork:     &network,
		ToAmount:        amount,
		ToCurrency:      data.Token.ToString(),
		ToNetwork:       &network,
		Narration:       &data.Narration,
	}

	transaction, err := c.repo.CreateTransaction(ctx, &internalTransaction)
	if err != nil {
		return response.ServerError(err)
	}

	// let's send it in the background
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

	// add to audit log
	if err = c.logCryptoWalletTransactionCreated(ctx, user, data, sourceCryptoWallet.Id, source); err != nil {
		c.log.Debug(">>>>> ERROR ADDING CRYPTO WALLET TRANSACTION CREATED ACTION TO AUDIT LOG: %v", err)
	}

	return response.Success(constants.CryptoWalletTransactionSuccessfullyCreated, transaction)
}
