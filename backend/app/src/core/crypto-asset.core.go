package core

import (
	"context"
	"encoding/json"
	"errors"
	"fmt"
	"github.com/Vaulta-Inc/go-internals/common/helpers/service"
	"math/big"
	"strings"

	"github.com/google/uuid"

	"backend.app/src/common/constant"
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
	if err = data.Token.IsCryptoAndSupported(&data.Network); err != nil {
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
	assetDetails, err := service.FindSupportedAsset(ctx, c.Config.AppEnv, c.log, c.redisService, c.fireblocksService, data.Token.ToString(), data.Network.String())
	//assetDetails, err := c.findSupportedAsset(ctx, data.Token.ToString(), data.Network.String())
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
	// pre-allocate
	walletsWithBalances := make([]*dtos.CryptoWalletResponseDto, len(result.CryptoWallets))

	// let's process each wallet
	for i, wallet := range result.CryptoWallets {
		walletsWithBalances[i] = parseCryptoWalletWithBalance(wallet)
	}

	// return results
	results := dtos.CryptoWalletsResponseDto{
		CryptoWallets: walletsWithBalances,
		PageInfo:      result.PageInfo,
	}

	return response.Success(constants.CryptoWalletsSuccessfullyFetched, results)
}

// GetSingleCryptoWallet gets a single crypto wallet by its id
func (c *Core) GetSingleCryptoWallet(ctx context.Context, cryptoWalletId uuid.UUID, user *models.User) *response.Response {
	cryptoWallet, err := c.repo.GetCryptoWallet(ctx, helpers.Map{"id": cryptoWalletId, "business_id": user.BusinessId})
	if err != nil {
		return response.ServerError(err)
	}

	return response.Success(constants.CryptoWalletSuccessfullyFetched, parseCryptoWalletWithBalance(cryptoWallet))
}

// parseCryptoWalletWithBalance parses crypto wallet details with internal balance object
func parseCryptoWalletWithBalance(cryptoWallet *models.CryptoWallet) *dtos.CryptoWalletResponseDto {
	// extract to balance dto
	var balance *dtos.BalanceDto
	if cryptoWallet.Balance != nil {
		currency := constants.Currency(cryptoWallet.DisplaySymbol)
		floatAmount := func(amount *big.Float) float64 {
			amt, _ := amount.Float64()
			return amt
		}
		balance = &dtos.BalanceDto{
			Total:        floatAmount(cryptoWallet.Balance.Total.Float),
			LockedAmount: floatAmount(cryptoWallet.Balance.LockedAmount.Float),
			Available:    floatAmount(cryptoWallet.Balance.AvailableBalance.Float),
			Pending:      floatAmount(cryptoWallet.Balance.Pending.Float),
			Currency:     currency.ToString(),
			HasMinor:     currency.HasMinor(),
		}
	}

	// build response dto
	return &dtos.CryptoWalletResponseDto{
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
}

// findSupportedAsset finds asset details from supported assets
func (c *Core) findSupportedAssetSelf(ctx context.Context, token, network string) (*models.AssetDetails, error) {
	// only call fireblocks when it's prod
	if c.Config.AppEnv != "prod" {
		assetId, err := constants.GetCrytpoAssetId(constants.Currency(token), constants.Network(network))
		if err != nil {
			return nil, err
		}
		return &models.AssetDetails{
			LegacyId:      assetId,
			DisplaySymbol: token,
		}, nil
	}

	// attempt getting from redis
	assetDetails, err := c.getSupportedCryptoAssetIdsFromRedis(ctx, token, network)
	if err == nil {
		return assetDetails, nil
	}
	c.log.Debug("error getting asset details from redis: %v", err)

	// if all else failed, call fireblocks
	deprecated := false
	supportedAssetsPaginated, err := c.fireblocksService.GetSupportedAssetsPaginated(ctx, &models.GetPagedSupportedAssetsRequest{
		Symbol:     &token,
		Deprecated: &deprecated, // we only want to deal with non-deprecated assets
	}, uuid.NewString())
	if err != nil {
		return nil, err
	}

	// let's build a map for a faster lookup
	assetByStandards := make(map[string]interface{})
	for _, asset := range supportedAssetsPaginated.Data {
		for _, standard := range asset.Onchain.Standards {
			assetByStandards[standard] = asset
		}
	}

	// get the record that matches the token and network type from supported assets list
	details, found := assetByStandards[network]
	if !found {
		// we don't want to continue when the asset is not supported
		return nil, message.ErrCryptoAssetNotSupported
	}

	// cast to models.AssetDetails
	asstDetails, ok := details.(models.AssetDetails)
	if !ok {
		return nil, message.ErrCryptoAssetNotSupported
	}

	// set value on redis
	err = c.redisService.JsonSet(ctx, fmt.Sprintf("%s:%s", constant.RedisKeySupportedCryptoAssetIds.ToString(), strings.ToLower(token)), assetByStandards)
	if err != nil {
		c.log.Debug("error setting asset details on redis: %v", err)
	}

	return &asstDetails, nil
}

func (c *Core) getSupportedCryptoAssetIdsFromRedis(ctx context.Context, token string, network string) (*models.AssetDetails, error) {
	// attempt to get from redis
	jsonGet, err := c.redisService.JsonGet(ctx, fmt.Sprintf("%s:%s", constant.RedisKeySupportedCryptoAssetIds.ToString(), strings.ToLower(token)))
	if err != nil {
		c.log.Debug("json get failed: %v", err)
		return nil, err
	}
	if jsonGet == nil {
		return nil, message.ErrCryptoAssetNotSupported
	}
	s := []byte(jsonGet.(string))
	assetByStandards := make(map[string]models.AssetDetails)
	err = json.Unmarshal(s, &assetByStandards)
	if err != nil {
		return nil, err
	}

	// get the record that matches the token and network type from supported assets list
	assetDetails, found := assetByStandards[network]
	if !found {
		// we don't want to continue when the asset is not supported
		c.log.Debug("asset not found: %v", err)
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
	if err != nil && !errors.Is(err, message.ErrAssetWalletAlreadyExists) {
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
