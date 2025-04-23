package core

import (
	"backend.app/src/common/message"
	"backend.app/src/dtos"
	"context"
	"github.com/Vaulta-Inc/go-internals/common/constants"
	"github.com/Vaulta-Inc/go-internals/common/helpers"
	"github.com/Vaulta-Inc/go-internals/models"
	"github.com/Vaulta-Inc/go-internals/response"
	"github.com/google/uuid"
	"strings"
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

	var (
		cryptoWallet                                                                   *models.CryptoWallet
		providerReference, assetId, walletAddress, displayName, displaySymbol, network string
		legacyAddress                                                                  *string
	)

	// get default provider name from config
	provider := c.Config.DefaultCryptoWalletProvider
	switch provider {
	default:
		// assuming fireblocks for now
		provider = constants.CryptoWalletProviderFireblocks.String()

		token := data.Token.ToString()
		network = data.Network.String()
		var deprecated bool
		// let's call get supported assets to extract the assetId
		var supportedAssetsPaginated *models.GetSupportedAssetsPaginated
		supportedAssetsPaginated, err = c.fireblocksService.GetSupportedAssetsPaginated(ctx, &models.GetPagedSupportedAssetsRequest{
			Symbol:     &token,
			Deprecated: &deprecated, // we only want to deal with non-deprecated assets
		}, uuid.NewString())
		if err != nil {
			return response.ServerError(err)
		}

		var (
			assetDetails models.AssetDetails
			foundAsset   bool
		)

		// get the record that matches the token and network type from supported assets list
	outer:
		for _, asset := range supportedAssetsPaginated.Data {
			for _, standard := range asset.Onchain.Standards {
				if network == standard {
					assetDetails = asset
					foundAsset = true
					break outer
				}
			}
		}

		// we don't want to continue when the asset is not supported on this environment
		if !foundAsset {
			return response.ServerError(message.ErrCryptoAssetNotSupported)
		}

		assetId = assetDetails.LegacyId // we're to stick with legacyId for now

		// if vault account exists, return it, else create a new one
		var vaultAccount *models.VaultAccount
		vaultAccount, err = c.fireblocksService.CreateVaultAccount(ctx, models.CreateVaultAccountRequest{
			Name: business.CompanyName,
		}, uuid.NewString())
		if err != nil {
			return response.ServerError(err)
		}

		// create a vault wallet based on the request
		_, err = c.fireblocksService.CreateVaultWallet(ctx, vaultAccount.Id, assetId, models.CreateVaultWalletRequest{}, uuid.NewString())
		if err != nil {
			// api error code - 1026 indicates that vault wallet already exists for this vault account and assetId
			if !strings.Contains(err.Error(), "api error code - 1026") {
				return response.ServerError(err)
			}
		}

		// we want to ensure only one deposit address per wallet is created by businesses, at least for now
		var assetDepositAddresses *models.AssetDepositAddressesResponse
		assetDepositAddresses, err = c.fireblocksService.GetAssetDepositAddressesPaginated(ctx, vaultAccount.Id, assetId, nil, uuid.NewString())
		if err != nil {
			return response.ServerError(err)
		}

		var assetDepositAddress models.FbAddress
		// if no existing deposit address, we create one
		if len(assetDepositAddresses.Addresses) == 0 {
			var depositAddress *models.AssetDepositAddress
			depositAddress, err = c.fireblocksService.CreateAssetDepositAddress(ctx, vaultAccount.Id, assetId, models.CreateAssetDepositAddressRequest{
				Description:   business.CompanyName,
				CustomerRefId: business.Id.String(),
			}, uuid.NewString())
			if err != nil {
				return response.ServerError(err)
			}
			assetDepositAddress.Address = depositAddress.Address
			assetDepositAddress.LegacyAddress = depositAddress.LegacyAddress
			assetDepositAddress.EnterpriseAddress = depositAddress.EnterpriseAddress
			assetDepositAddress.Bip44AddressIndex = depositAddress.Bip44AddressIndex
		} else {
			// we expect there to be ONLY one deposit address in this wallet
			assetDepositAddress = assetDepositAddresses.Addresses[0]
		}

		if assetDepositAddress.LegacyAddress != "" {
			legacyAddress = &assetDepositAddress.LegacyAddress
		}
		providerReference = vaultAccount.Id
		walletAddress = assetDepositAddress.Address
		displayName = assetDetails.DisplayName
		displaySymbol = assetDetails.DisplaySymbol

		// create crypto wallet object
		cryptoWallet = &models.CryptoWallet{
			BusinessId:        user.BusinessId,
			ProviderReference: providerReference,
			AssetId:           assetId,
			Provider:          provider,
			WalletAddress:     walletAddress,
			LegacyAddress:     legacyAddress,
			DisplayName:       displayName,
			DisplaySymbol:     displaySymbol,
			Network:           network,
			Status:            constants.CryptoWalletStatusInactive.String(), // let's implement a process for admins to activate a wallet creation
		}
	}

	cryptoWallet, err = c.repo.CreateCryptoWallet(ctx, cryptoWallet)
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
