package core

import (
	"context"
	"errors"
	"fmt"
	"time"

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
	if err = data.Token.IsCryptoAndSupported(data.Network); err != nil {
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

	// let's generate a unique wallet name for this business
	internalWalletName := fmt.Sprintf("%s-%s-%s", slug, business.Slug, helpers.GenerateUniqueReferenceId(8))

	// find asset details in supported assets
	assetDetails, err := c.findSupportedAsset(ctx, data.Token.ToString(), data.Network.String())
	if err != nil {
		return response.BadRequest(err)
	}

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
		Provider:           constants.ProviderFireblocks.String(),
		Status:             constants.ExternalWalletStatusPending.String(),
	}
	externalWallet, err = c.repo.CreateExternalWallet(ctx, externalWallet)
	if err != nil {
		return response.ServerError(err)
	}

	// add to audit log
	if err = c.logExternalWalletCreated(ctx, user, data, externalWallet.Id, source); err != nil {
		c.log.Debug(">>>>> ERROR ADDING EXTERNAL WALLET CREATED ACTION TO AUDIT LOG: %v", err)
	}
	// TODO: transform whitelistWalletResponse to dto

	return response.Success(constants.ExternalWalletSuccessfullyCreated, parseToExternalWalletDto(externalWallet))
}

// GetExternalWallets gets multiple external wallets with pagination
func (c *Core) GetExternalWallets(ctx context.Context, user *models.User, query *models.APIPagingDto) *response.Response {
	result, err := c.repo.GetAllExternalWallets(ctx, user.BusinessId, query)
	if err != nil {
		return response.ServerError(err)
	}

	externalWalletsDto := make([]*dtos.ExternalWalletResponseDto, 0)
	for i, wallet := range result.Wallets {
		externalWalletsDto[i] = parseToExternalWalletDto(wallet)
	}

	// return results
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

// ToggleExternalWalletStatus toggles the status of an external wallet by its id
func (c *Core) ToggleExternalWalletStatus(ctx context.Context, externalWalletId uuid.UUID, user *models.User, auditSource *models.AuditSource) *response.Response {
	existingWallet, err := c.repo.GetExternalWallet(ctx, helpers.Map{"id": externalWalletId, "business_id": user.BusinessId})
	if err != nil {
		return response.ServerError(err)
	}

	update := map[string]interface{}{}

	status := constants.ExternalWalletStatus(existingWallet.Status)
	switch status {
	case constants.ExternalWalletStatusInactive, constants.ExternalWalletStatusPending:
		status = constants.ExternalWalletStatusActive
		// resetting the deactivated_at field
		update["deactivated_at"] = nil
	default:
		status = constants.ExternalWalletStatusInactive
		update["deactivated_at"] = helpers.PointerTime(time.Now().UTC())
	}
	update["status"] = status

	err = c.repo.UpdateExternalWalletByID(ctx, externalWalletId, user.BusinessId, update)
	if err != nil {
		return response.ServerError(err)
	}
	// add to audit log
	if err = c.logExternalWalletCreated(ctx, user, status, externalWalletId, auditSource); err != nil {
		c.log.Debug(">>>>> ERROR ADDING EXTERNAL WALLET STATUS UPDATED ACTION TO AUDIT LOG: %v", err)
	}

	return response.Success(constants.ExternalWalletStatusSuccessfullyUpdated(status.String()), nil)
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
