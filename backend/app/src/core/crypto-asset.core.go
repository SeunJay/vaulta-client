package core

import (
	"context"
	"errors"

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

	// confirm that only crypto tokens are allowed
	if !data.Token.IsCrypto() {
		return response.ServerError(message.ErrCryptoAssetsOnlyAllowed)
	}

	// check if we already have this created on db
	cryptoWallet, err := c.repo.GetCryptoWallet(ctx, helpers.Map{"display_symbol": data.Token.ToString(), "network": data.Network.String()})
	if err != nil {
		return response.ServerError(err)
	}
	if cryptoWallet.Id != uuid.Nil {
		return response.ServerError(message.ErrCryptoWalletExists)
	}
	// find asset details in supported assets
	assetDetails, err := c.findSupportedAsset(ctx, data.Token.ToString(), data.Network.String())
	if err != nil {
		return response.ServerError(err)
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

	// we want to ensure only one deposit address per wallet is created by businesses, at least for now
	depositAddress, err := c.getOrCreateDepositAddress(ctx, vaultAccount.Id, assetDetails.LegacyId, business)
	if err != nil {
		return response.ServerError(err)
	}

	// build and save crypto wallet object
	cryptoWallet, err = c.buildAndSaveCryptoWallet(ctx, user, vaultAccount.Id, assetDetails, depositAddress, data.Network.String())
	if err != nil {
		return response.ServerError(err)
	}

	// add to audit log
	if err = c.logCryptoWalletCreated(ctx, user, data, cryptoWallet.Id, source); err != nil {
		c.log.Debug(">>>>> ERROR ADDING CRYPTO WALLET CREATED ACTION TO AUDIT LOG: %v", err)
	}

	return response.Success(constants.CryptoWalletSuccessfullyCreated, cryptoWallet)
}

// GetCryptoWallets gets all crypto wallets
func (c *Core) GetCryptoWallets(ctx context.Context, query *models.APIPagingDto) *response.Response {
	result, err := c.repo.GetAllCryptoWallets(ctx, query)
	if err != nil {
		return response.ServerError(err)
	}
	return response.Success(constants.CryptoWalletsSuccessfullyFetched, result)
}

// GetSingleCryptoWallet gets a single crypto wallet by its id
func (c *Core) GetSingleCryptoWallet(ctx context.Context, cryptoWalletId uuid.UUID) *response.Response {
	cryptoWallet, err := c.repo.GetCryptoWallet(ctx, helpers.Map{"id": cryptoWalletId})
	if err != nil {
		return response.ServerError(err)
	}
	return response.Success(constants.CryptoWalletSuccessfullyFetched, cryptoWallet)
}

// findSupportedAsset finds asset details from supported assets
func (c *Core) findSupportedAsset(ctx context.Context, token, network string) (models.AssetDetails, error) {
	deprecated := false
	supportedAssetsPaginated, err := c.fireblocksService.GetSupportedAssetsPaginated(ctx, &models.GetPagedSupportedAssetsRequest{
		Symbol:     &token,
		Deprecated: &deprecated, // we only want to deal with non-deprecated assets
	}, uuid.NewString())
	if err != nil {
		return models.AssetDetails{}, err
	}

	// let's build a map for faster lookup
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
		return models.AssetDetails{}, message.ErrCryptoAssetNotSupported
	}

	return assetDetails, nil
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
	if err != nil {
		// check if error is because wallet already exists
		if !errors.As(err, &message.ErrAssetWalletAlreadyExists) {
			return err
		}
		// wallet already exists, continue
	}
	return nil
}

// getOrCreateDepositAddress gets or creates a deposit address on fireblocks
func (c *Core) getOrCreateDepositAddress(ctx context.Context, vaultAccountId, assetId string, business *models.Business) (*models.FbAddress, error) {
	assetDepositAddresses, err := c.fireblocksService.GetAssetDepositAddressesPaginated(ctx, vaultAccountId, assetId, nil, uuid.NewString())
	if err != nil {
		return nil, err
	}

	var depositAddress models.FbAddress

	// if no existing deposit address, we create one
	if len(assetDepositAddresses.Addresses) == 0 {
		newAddress, err := c.fireblocksService.CreateAssetDepositAddress(ctx, vaultAccountId, assetId, models.CreateAssetDepositAddressRequest{
			Description:   business.CompanyName,
			CustomerRefId: business.Id.String(),
		}, uuid.NewString())
		if err != nil {
			return nil, err
		}

		depositAddress = models.FbAddress{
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
func (c *Core) buildAndSaveCryptoWallet(ctx context.Context, user *models.User,
	providerReference string, assetDetails models.AssetDetails, depositAddress *models.FbAddress, network string) (*models.CryptoWallet, error) {

	var legacyAddress *string
	if depositAddress.LegacyAddress != "" {
		legacyAddress = &depositAddress.LegacyAddress
	}

	cryptoWallet := &models.CryptoWallet{
		BusinessId:        user.BusinessId,
		ProviderReference: providerReference,
		AssetId:           assetDetails.LegacyId,
		Provider:          constants.CryptoWalletProviderFireblocks.String(),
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
