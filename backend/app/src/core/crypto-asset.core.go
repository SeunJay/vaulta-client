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
	key := fmt.Sprintf("%s:%s:%s", constants.RedisKeySupportedCryptoAssetIds.ToString(), strings.ToLower(data.Token.ToString()), constants.ProviderFireblocks.String())
	assetDetails, err := c.fireblocksService.FindSupportedAsset(ctx, key, data.Token, data.Network)
	if err != nil {
		return response.BadRequest(err)
	}

	walletDetails, err := c.fireblocksService.GenerateCryptoWallet(ctx, assetDetails, business.CompanyName, business.Id.String())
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
	cryptoWallet, err = c.buildAndSaveCryptoWallet(ctx, balanceId, user.BusinessId, walletDetails, data.Network.String(), nil)
	if err != nil {
		return response.ServerError(err)
	}

	// add to audit log
	if err = c.logCryptoWalletCreated(ctx, user, data, cryptoWallet.Id, source); err != nil {
		c.log.Debug(">>>>> ERROR ADDING CRYPTO WALLET CREATED ACTION TO AUDIT LOG: %v", err)
	}

	return response.Success(constants.CryptoWalletSuccessfullyCreated, cryptoWallet)
}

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

// buildAndSaveCryptoWallet builds and saves a crypto wallet
func (c *Core) buildAndSaveCryptoWallet(ctx context.Context, balanceId *uuid.UUID, businessId uuid.UUID, walletDetails *models.GenerateCryptoWalletResponse, network string, customerRefId *string) (*models.CryptoWallet, error) {
	cryptoWallet := &models.CryptoWallet{
		BusinessId:        businessId,
		BalanceId:         *balanceId,
		CustomerRefId:     customerRefId,
		ProviderReference: walletDetails.ProviderReference,
		AssetId:           walletDetails.AssetId,
		Provider:          walletDetails.Provider,
		WalletAddress:     walletDetails.WalletAddress,
		LegacyAddress:     walletDetails.LegacyAddress,
		DisplayName:       walletDetails.DisplayName,
		DisplaySymbol:     walletDetails.DisplaySymbol,
		Network:           network,
		Status:            constants.CryptoWalletStatusActive.String(),
	}
	if customerRefId != nil {
		cryptoWallet.Status = constants.CryptoWalletStatusInactive.String() // let's create an approval flow for api users
	}

	cryptoWallet, err := c.repo.CreateCryptoWallet(ctx, cryptoWallet)
	if err != nil {
		return nil, err
	}
	return cryptoWallet, nil
}
