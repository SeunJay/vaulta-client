package core

import (
	"context"
	"time"

	"backend.app/src/common/constant"
	"backend.app/src/common/message"
	"backend.app/src/dtos"
	"github.com/Vaulta-Inc/go-internals/common/constants"
	"github.com/Vaulta-Inc/go-internals/common/helpers"
	"github.com/Vaulta-Inc/go-internals/models"
	"github.com/Vaulta-Inc/go-internals/response"
)

// ChangePassword changes a user's password
func (c *Core) ChangePassword(ctx context.Context, data *dtos.ChangePasswordDto, user *models.User) *response.Response {
	// validate old password
	if isValid := helpers.CompareHash(*user.PasswordHash, data.OldPassword); !isValid {
		return response.BadRequest(message.ErrIncorrectPassword)
	}
	passwordHash := helpers.Hash(data.NewPassword)
	update := &models.User{
		PasswordHash: &passwordHash,
	}
	if !user.PasswordChanged {
		update.PasswordChanged = true
	}
	// update user with new
	if err := c.repo.UpdateUserByID(ctx, user.Id, update); err != nil {
		return response.ServerError(err)
	}
	return response.Success(constant.PasswordChangedSuccessfully, nil)
}

// Initiate2FA handles the 2FA process initialization
func (c *Core) Initiate2FA(ctx context.Context, user *models.User, source *models.AuditSource) *response.Response {
	// get business
	_, err := c.repo.GetBusiness(ctx, helpers.Map{"id": user.BusinessId})
	if err != nil {
		return response.ServerError(err)
	}

	// check if the user has completed 2FA prior now
	if user.TwoFaSetupAt != nil && user.TwoFaKey != nil {
		c.log.Debug("2fa already set up")
		return response.BadRequest(message.Err2faAlreadySetup)
	}

	key, err := c.twoFAService.GenerateNewKey(constant.TwoFAIssuer, user.Email)
	if err != nil {
		return response.ServerError(message.ErrUnableToGenerate2fa)
	}

	// store the details in the DB
	user.TwoFaKey = &key.Secret

	err = c.repo.UpdateUserByID(ctx, user.Id, user)
	if err != nil {
		c.log.Debug("unable to update user 2fa key: %v", err)
		return response.ServerError(message.ErrSomethingWentWrong)
	}

	// add to audit log
	err = c.logUser2FAInitiated(ctx, user, user.Id, source)
	if err != nil {
		c.log.Debug("unable to log user 2fa initiated action: %v", err)
	}

	return response.Success(constants.TwoFAInitiatedSuccessfully, dtos.TwoFADetailsResponseDto{
		QRCode: key.QRImage,
	})
}

// Complete2FA handles the 2FA process completion
func (c *Core) Complete2FA(ctx context.Context, user *models.User, input dtos.Confirm2FADto, source *models.AuditSource) *response.Response {
	// get business
	_, err := c.repo.GetBusiness(ctx, helpers.Map{"id": user.BusinessId})
	if err != nil {
		return response.ServerError(err)
	}

	// check if the user has initiated 2FA prior now
	if user.TwoFaKey == nil {
		c.log.Debug("2fa not set up")
		return response.BadRequest(message.Err2faNotSetup)
	}

	// generate recovery codes - 16 words by default
	recoveryCodes, err := helpers.GenerateRecoveryCodes(16)
	if err != nil {
		c.log.Debug("unable to generate recovery codes")
		return response.ServerError(message.ErrUnableToGenerate2faRecoveryCodes)
	}

	if valid := c.twoFAService.ValidateCode(input.Code, *user.TwoFaKey); !valid {
		return response.BadRequest(message.ErrInvalid2faCode)
	}

	// store the details in the DB
	user.TwoFaSetupAt = helpers.PointerTime(time.Now().UTC())
	user.TwoFaRecoveryCodes = recoveryCodes
	err = c.repo.UpdateUserByID(ctx, user.Id, user)
	if err != nil {
		c.log.Debug("unable to update user 2fa details: %v", err)
		return response.ServerError(message.ErrSomethingWentWrong)
	}

	// add to audit log
	err = c.logUser2FACompleted(ctx, user, user.Id, source)
	if err != nil {
		c.log.Debug("unable to log user 2fa completed action: %v", err)
	}

	return response.Success(constants.TwoFACompletedSuccessfully, dtos.TwoFARecoveryCodesResponseDto{
		RecoveryCodes: recoveryCodes,
	})
}

// Verify2FA handles verifying the 2FA code
func (c *Core) Verify2FA(ctx context.Context, user *models.User, input dtos.Confirm2FADto, source *models.AuditSource) *response.Response {
	// get business
	_, err := c.repo.GetBusiness(ctx, helpers.Map{"id": user.BusinessId})
	if err != nil {
		return response.ServerError(err)
	}

	// check if the user has initiated 2FA prior now
	if user.TwoFaKey == nil || user.TwoFaSetupAt == nil {
		c.log.Debug("2fa not set up")
		return response.BadRequest(message.Err2faNotSetup)
	}

	if valid := c.twoFAService.ValidateCode(input.Code, *user.TwoFaKey); !valid {
		return response.BadRequest(message.ErrInvalid2faCode)
	}

	// add to audit log
	err = c.logUser2FACompleted(ctx, user, user.Id, source)
	if err != nil {
		c.log.Debug("unable to log user 2fa verified action: %v", err)
	}

	return response.Success(constants.TwoFAVerifiedSuccessfully, nil)
}
