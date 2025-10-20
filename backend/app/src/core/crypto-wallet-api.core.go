package core

import (
	"context"
	"errors"
	"fmt"
	"math/big"
	"strings"

	"github.com/google/uuid"

	"backend.app/src/common/message"
	"backend.app/src/dtos"
	"github.com/Vaulta-Inc/go-internals/common/constants"
	"github.com/Vaulta-Inc/go-internals/common/helpers"
	"github.com/Vaulta-Inc/go-internals/models"
	"github.com/Vaulta-Inc/go-internals/response"
)

// APICreateCryptoWallet creates a new crypto wallet
func (c *Core) APICreateCryptoWallet(ctx context.Context, data *dtos.APICreateCryptoWalletDto, user *models.User, source *models.AuditSource) *response.Response {
	// check if business id exists on record
	business, err := c.repo.GetBusiness(ctx, helpers.Map{"id": user.BusinessId})
	if err != nil {
		return response.ServerError(err)
	}

	// assert that only supported crypto tokens are allowed
	if err = data.Asset.IsCryptoAndSupported(&data.Network); err != nil {
		return response.BadRequest(err)
	}

	// check if we already have this created on db
	cryptoWallet, err := c.repo.GetCryptoWallet(ctx, helpers.Map{"business_id": user.BusinessId, "display_symbol": data.Asset.ToString(), "network": data.Network.String(), "customer_ref_id": data.CustomerRefId})
	if err != nil && !errors.Is(err, message.ErrCryptoWalletNotFound) {
		return response.ServerError(err)
	}
	if cryptoWallet != nil {
		return response.BadRequest(message.ErrCryptoWalletExists)
	}

	// find asset details in supported assets
	key := fmt.Sprintf("%s:%s:%s", constants.RedisKeySupportedCryptoAssetIds.ToString(), strings.ToLower(data.Asset.ToString()), constants.ProviderFireblocks.String())
	assetDetails, err := c.fireblocksService.FindSupportedAsset(ctx, key, data.Asset, data.Network)
	if err != nil {
		return response.BadRequest(err)
	}

	walletDetails, err := c.fireblocksService.GenerateCryptoWallet(ctx, assetDetails, fmt.Sprintf("%s-%s", business.CompanyName, data.CustomerRefId), fmt.Sprintf("%s-%s", business.Id.String(), data.CustomerRefId))
	if err != nil {
		return response.ServerError(err)
	}

	// let's create a balance object for crypto wallet
	balanceId, err := c.createBalance(ctx, data.Asset, data.Asset.HasMinor(), user, source)
	if err != nil {
		return response.ServerError(err)
	}
	c.log.Debug(">>>>> CREATED BALANCE-ID FOR CRYPTO WALLET: %s", balanceId)

	// build and save a crypto wallet object
	cryptoWallet, err = c.buildAndSaveCryptoWallet(ctx, balanceId, business.Id, walletDetails, data.Network.String(), &data.CustomerRefId)
	if err != nil {
		return response.ServerError(err)
	}

	// add to audit log
	if err = c.logCryptoWalletCreated(ctx, user, data, cryptoWallet.Id, source); err != nil {
		c.log.Debug(">>>>> ERROR ADDING CRYPTO WALLET CREATED ACTION TO AUDIT LOG: %v", err)
	}

	return response.Success(constants.CryptoWalletSuccessfullyCreated, buildCryptoWalletApiResponse(cryptoWallet))
}

func buildCryptoWalletApiResponse(cryptoWallet *models.CryptoWallet) *dtos.APICreateCryptoWalletResponseDto {
	// build api response
	apiResponse := &dtos.APICreateCryptoWalletResponseDto{
		Id:            cryptoWallet.Id,
		Asset:         constants.Currency(cryptoWallet.DisplaySymbol),
		Network:       constants.Network(cryptoWallet.Network),
		WalletAddress: cryptoWallet.WalletAddress,
		Status:        cryptoWallet.Status,
		CreatedAt:     cryptoWallet.CreatedAt,
		UpdatedAt:     cryptoWallet.UpdatedAt,
	}
	if cryptoWallet.CustomerRefId != nil {
		apiResponse.CustomerRefId = *cryptoWallet.CustomerRefId
	}
	return apiResponse
}
