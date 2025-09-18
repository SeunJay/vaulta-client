package core

import (
	"context"
	"errors"
	"fmt"
	"strings"

	"github.com/google/uuid"

	"backend.app/src/common/message"
	"backend.app/src/dtos"
	"github.com/Vaulta-Inc/go-internals/common/constants"
	"github.com/Vaulta-Inc/go-internals/common/helpers"
	"github.com/Vaulta-Inc/go-internals/models"
	"github.com/Vaulta-Inc/go-internals/response"
)

// CreateExternalWallet creates a new external wallet
func (c *Core) CreateExternalWallet(ctx context.Context, data *dtos.CreateExternalWalletDto, user *models.User, source *models.AuditSource) *response.Response {
	// check if business id exists on record
	business, err := c.repo.GetBusiness(ctx, helpers.Map{"id": user.BusinessId})
	if err != nil {
		return response.ServerError(err)
	}
	// confirm that business has been activated
	if business.Status != constants.BusinessStatusActive.ToString() {
		return response.BadRequest(message.ErrBusinessNotActive)
	}

	// assert that only supported crypto tokens and networks are allowed
	if err = data.Token.IsCryptoAndSupported(&data.Network); err != nil {
		return response.BadRequest(err)
	}

	slug := helpers.ToSlug(data.WalletName)

	externalWallet, err := c.repo.GetExternalWallet(ctx, helpers.Map{"slug": slug})
	if err != nil && !errors.Is(err, message.ErrExternalWalletNotFound) {
		return response.ServerError(err)
	}
	if externalWallet != nil {
		return response.BadRequest(message.ErrExternalWalletSlugAlreadyExists)
	}

	// find asset details in supported assets
	key := fmt.Sprintf("%s:%s", constants.RedisKeySupportedCryptoAssetIds.ToString(), strings.ToLower(data.Token.ToString()))
	assetDetails, err := c.fireblocksService.FindSupportedAsset(ctx, key, data.Token, data.Network)
	//assetDetails, err := c.findSupportedAsset(ctx, data.Token.ToString(), data.Network.String())
	if err != nil {
		return response.BadRequest(err)
	}

	// confirm also that one of the internal wallet addresses in our firennlocks workspace is not being used.
	// if used, set a flag on this external account to treat its transactions as wallet to wallet(internal)
	isInternal, _ := c.isInternalWalletAddress(ctx, data.WalletAddress)

	// let's generate a unique wallet name for this business
	internalWalletName := fmt.Sprintf("%s-%s-%s", slug, business.Slug, helpers.GenerateUniqueReferenceId(8))

	// now call fireblocks to whitelist the wallet details
	reference := helpers.GenerateUniqueReferenceId(16)
	whitelistWalletResponse, err := c.fireblocksService.WhitelistWalletAddress(ctx, models.WhitelistWalletAddressRequest{
		WalletName:    internalWalletName,
		CustomerRefID: &reference,
		AssetID:       assetDetails.LegacyId,
		WalletAddress: data.WalletAddress,
		WalletTag:     data.WalletTag,
	}, uuid.NewString())
	if err != nil {
		return response.ServerError(err)
	}

	c.log.Debug("external wallet whitelisting response: %v", whitelistWalletResponse)

	// build and save an external wallet object
	externalWallet = &models.ExternalWallet{
		BusinessId:         user.BusinessId,
		Currency:           data.Token.ToString(),
		Network:            data.Network.String(),
		WalletName:         data.WalletName,
		ProviderWalletName: internalWalletName,
		Slug:               slug,
		Reference:          reference,
		Description:        data.Description,
		WalletAddress:      data.WalletAddress,
		WalletTag:          data.WalletTag,
		AssetId:            &assetDetails.LegacyId,
		IsInternalWallet:   &isInternal,
		Provider:           constants.ProviderFireblocks.String(),
		Status:             constants.ExternalWalletStatusInactive.String(),
	}
	externalWallet, err = c.repo.CreateExternalWallet(ctx, externalWallet)
	if err != nil {
		return response.ServerError(err)
	}

	// add to audit log
	if err = c.logExternalWalletCreated(ctx, user, data, externalWallet.Id, source); err != nil {
		c.log.Debug(">>>>> ERROR ADDING EXTERNAL WALLET CREATED ACTION TO AUDIT LOG: %v", err)
	}

	return response.Success(constants.ExternalWalletSuccessfullyCreated, parseToExternalWalletDto(externalWallet))
}

// GetExternalWallets gets multiple external wallets with pagination
func (c *Core) GetExternalWallets(ctx context.Context, user *models.User, query *models.APIPagingDto) *response.Response {
	result, err := c.repo.GetAllExternalWallets(ctx, user.BusinessId, query)
	if err != nil {
		return response.ServerError(err)
	}

	externalWalletsDto := make([]*dtos.ExternalWalletResponseDto, len(result.Wallets))
	for i, wallet := range result.Wallets {
		externalWalletsDto[i] = parseToExternalWalletDto(wallet)
	}

	// build results
	results := dtos.ExternalWalletsResponseDto{
		ExternalWallets: externalWalletsDto,
		PageInfo:        result.PageInfo,
	}

	return response.Success(constants.ExternalWalletsSuccessfullyFetched, results)
}

// GetSingleExternalWallet gets a single external wallet by its id
func (c *Core) GetSingleExternalWallet(ctx context.Context, externalWalletId, businessId uuid.UUID) *response.Response {
	externalWallet, err := c.repo.GetExternalWallet(ctx, helpers.Map{"id": externalWalletId, "business_id": businessId})
	if err != nil {
		return response.ServerError(err)
	}

	return response.Success(constants.ExternalWalletSuccessfullyFetched, parseToExternalWalletDto(externalWallet))
}

// IsInternalWalletAddress checks whether a given wallet address matches to existing ones in our workspace as generated by providers
// if it does, then the function returns `true`, else, `false`..
// this is used to determine whether a given wallet address is an internal wallet address or not.
// We need to correctly handle scenarios where a business passes a fireblocks wallet in our workspace to us as external wallet
func (c *Core) isInternalWalletAddress(ctx context.Context, walletAddress string) (bool, error) {
	wallet, err := c.repo.GetCryptoWallet(ctx, helpers.Map{"wallet_address": walletAddress})
	if err != nil {
		return false, err
	}
	return wallet != nil, nil
}

// parseCryptoWalletWithBalance parses crypto wallet details with internal balance object
func parseToExternalWalletDto(externalWallet *models.ExternalWallet) *dtos.ExternalWalletResponseDto {
	// build response dto
	return &dtos.ExternalWalletResponseDto{
		Id:                externalWallet.Id,
		BusinessId:        externalWallet.BusinessId,
		ProviderReference: externalWallet.Reference,
		AssetId:           externalWallet.AssetId,
		Provider:          externalWallet.Provider,
		WalletName:        externalWallet.WalletName,
		WalletAddress:     externalWallet.WalletAddress,
		WalletTag:         externalWallet.WalletTag,
		Currency:          externalWallet.Currency,
		Network:           externalWallet.Network,
		Description:       externalWallet.Description,
		ComplianceStatus:  externalWallet.ComplianceStatus,
		CompliancePartner: externalWallet.CompliancePartner,
		Status:            externalWallet.Status,
		CreatedAt:         externalWallet.CreatedAt,
		UpdatedAt:         externalWallet.UpdatedAt,
	}
}
