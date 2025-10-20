package core

import (
	"context"
	"errors"

	"backend.app/src/common/constant"
	"backend.app/src/common/message"
	"backend.app/src/dtos"
	"github.com/Vaulta-Inc/go-internals/common/constants"
	"github.com/Vaulta-Inc/go-internals/common/helpers"
	"github.com/Vaulta-Inc/go-internals/models"
	"github.com/Vaulta-Inc/go-internals/response"
	"github.com/Vaulta-Inc/go-internals/services/apikeyservice"
)

// GenerateApiKey handles the api key generation
func (c *Core) GenerateApiKey(ctx context.Context, data *dtos.Confirm2FADto, user *models.User, source *models.AuditSource) *response.Response {
	// verify 2fa first
	verify2FAResult := c.Verify2FA(ctx, user, data, source)
	if verify2FAResult.Error != nil {
		c.log.Debug("verify 2fa failed: %v", verify2FAResult.Error)
		return verify2FAResult
	}

	// check if business id exists on record
	business, err := c.repo.GetBusiness(ctx, helpers.Map{"id": user.BusinessId})
	if err != nil {
		return response.ServerError(err)
	}
	// confirm that business has been activated
	if business.Status != constants.BusinessStatusActive.ToString() {
		return response.BadRequest(message.ErrBusinessNotActive)
	}

	// first invalidate any existing api key
	err = c.repo.InvalidateLastActiveApiKey(ctx, business.Id)
	if err != nil {
		c.log.Debug("unable to invalidate last active api key: %v", err)
		return response.ServerError(err)
	}

	// let's generate an api key for this business entity
	var apiKeyObject *apikeyservice.ApiKeyObject
	apiKeyObject, err = c.apiKeyService.GenerateAPIKey(business.Id)
	if err != nil {
		return response.ServerError(err)
	}
	// let's create then
	_, err = c.repo.CreateApiKey(ctx, &models.ApiKey{
		PublicId:   apiKeyObject.Id,
		BusinessId: business.Id,
		Salt:       apiKeyObject.Salt,
		Hash:       apiKeyObject.Hash,
		Status:     constants.ApiKeyStatusActive.String(),
	})
	if err != nil {
		return response.ServerError(err)
	}

	_, err = c.repo.GetSingleUser(ctx, helpers.Map{"email": business.Email, "business_id": business.Id, "role": constant.UserRoleApiAccess.ToString(), "status": constant.UserStatusActive.ToString()})
	if err != nil && errors.Is(err, message.ErrUserNotFound) {
		c.log.Debug("unable to get user: %v", err)
		// also create a user with the API-access role assigned if not exists
		newUserObj := &models.User{
			Email:      business.Email,
			BusinessId: user.BusinessId,
			Role:       constant.UserRoleApiAccess.ToString(),
			Status:     constant.UserStatusActive.ToString(),
		}
		_, err = c.repo.CreateUser(ctx, newUserObj)
		if err != nil {
			return response.ServerError(err)
		}
	}

	if err = c.logBusinessApiKeyCreated(ctx, user, user.Id, source); err != nil {
		c.log.Debug("unable to execute business api key action: %v", err)
	}

	return response.Success(constant.ApiKeyGeneratedSuccessfully, dtos.ApiKeyResponseDto{
		ApiKey: apiKeyObject.RequestKey,
	})
}
