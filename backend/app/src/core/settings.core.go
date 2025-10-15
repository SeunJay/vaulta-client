package core

import (
	"context"
	"encoding/json"
	"errors"
	"fmt"
	"time"

	"backend.app/src/common/constant"
	"backend.app/src/common/message"
	"backend.app/src/dtos"
	"github.com/Vaulta-Inc/go-internals/common/constants"
	"github.com/Vaulta-Inc/go-internals/common/helpers"
	"github.com/Vaulta-Inc/go-internals/models"
	"github.com/Vaulta-Inc/go-internals/response"
	"github.com/Vaulta-Inc/go-internals/services/tokenmakerservice"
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

	// check if the user has completed 2FA prior now, if yes, throw error
	if user.IsTwoFaSetup != nil && *user.IsTwoFaSetup {
		c.log.Debug("2fa already set up")
		return response.BadRequest(message.Err2faAlreadySetup)
	}

	key, err := c.twoFAService.GenerateNewKey(constant.TwoFAIssuer, user.Email)
	if err != nil {
		return response.ServerError(message.ErrUnableToGenerate2fa)
	}

	// store the details in the DB
	user.TwoFaKey = &key.Secret
	user.IsTwoFaSetup = helpers.PointerBool(false)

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

	return response.Success(constant.TwoFAInitiatedSuccessfully, dtos.TwoFADetailsResponseDto{
		QRCode: key.QRImage,
	})
}

// Complete2FA handles the 2FA process completion
func (c *Core) Complete2FA(ctx context.Context, user *models.User, input *dtos.Confirm2FADto, source *models.AuditSource) *response.Response {
	// get business
	_, err := c.repo.GetBusiness(ctx, helpers.Map{"id": user.BusinessId})
	if err != nil {
		return response.ServerError(err)
	}

	// check if the user has completed 2FA prior now, if yes, throw error
	if user.IsTwoFaSetup != nil && *user.IsTwoFaSetup {
		c.log.Debug("2fa already set up")
		return response.BadRequest(message.Err2faAlreadySetup)
	}

	// check if user hasn't set up 2FA prior now
	if user.TwoFaKey == nil {
		c.log.Debug("2fa not set up")
		return response.BadRequest(message.Err2faNotSetup)
	}

	// generate and encrypt recovery codes if it doesn't exist
	var plainRecoveryCodes []string
	if len(user.TwoFaRecoveryCodes) < 1 { // exempt generating recovery code for users who reset 2fa
		// generate recovery codes - 16 words by default
		recoveryCodes, err := helpers.GenerateRecoveryCodes(16)
		if err != nil {
			c.log.Debug("unable to generate recovery codes")
			return response.ServerError(message.ErrUnableToGenerate2faRecoveryCodes)
		}

		// encrypt recovery codes before persisting to db
		encryptedCodes, err := helpers.BatchEncrypt(c.Config.Base64SecretKey, recoveryCodes, user.Id)
		if err != nil {
			c.log.Debug("unable to encrypt recovery codes: %v", err)
			return response.ServerError(message.ErrSomethingWentWrong)
		}

		user.TwoFaRecoveryCodes = encryptedCodes
		plainRecoveryCodes = recoveryCodes
	} else {
		// decrypt existing codes to return to user
		plainRecoveryCodes, err = helpers.BatchDecrypt(c.Config.Base64SecretKey, user.TwoFaRecoveryCodes, user.Id)
		if err != nil {
			c.log.Debug("unable to decrypt recovery codes: %v", err)
			return response.ServerError(message.ErrSomethingWentWrong)
		}
	}

	if valid := c.twoFAService.ValidateCode(input.Code, *user.TwoFaKey); !valid {
		return response.BadRequest(message.ErrInvalid2faCode)
	}

	// store the details in the DB
	user.TwoFaSetupAt = helpers.PointerTime(time.Now().UTC())
	user.IsTwoFaSetup = helpers.PointerBool(true)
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

	return response.Success(constant.TwoFACompletedSuccessfully, dtos.TwoFARecoveryCodesResponseDto{
		RecoveryCodes: plainRecoveryCodes,
	})
}

// Verify2FA handles verifying the 2FA code
func (c *Core) Verify2FA(ctx context.Context, user *models.User, input *dtos.Confirm2FADto, source *models.AuditSource) *response.Response {
	// get business
	_, err := c.repo.GetBusiness(ctx, helpers.Map{"id": user.BusinessId})
	if err != nil {
		return response.ServerError(err)
	}

	// check if the user has completed 2FA prior now, if not, throw error
	if user.IsTwoFaSetup == nil || !(*user.IsTwoFaSetup) {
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

	return response.Success(constant.TwoFAVerifiedSuccessfully, nil)
}

// InitiateReset2FA handles initiating the reset of 2FA for the user
func (c *Core) InitiateReset2FA(ctx context.Context, user *models.User, source *models.AuditSource) *response.Response {
	// get business
	_, err := c.repo.GetBusiness(ctx, helpers.Map{"id": user.BusinessId})
	if err != nil {
		return response.ServerError(err)
	}

	// check if the user has completed 2FA prior now, if not, throw error
	if user.IsTwoFaSetup == nil || !(*user.IsTwoFaSetup) {
		c.log.Debug("2fa not set up")
		return response.BadRequest(message.Err2faNotSetup)
	}

	// call token service to generate a new token
	tokenType := constant.RedisKeyReset2FAToken.ToString()
	key := fmt.Sprintf("%s:%s", tokenType, user.Email)
	duration := helpers.GetDurationFromTimeString(string(constants.TokenTtlAuth)) // 5 mins is enough
	token := c.TokenService.SetToken(ctx, key, &duration)

	// send 2fa reset notification
	go func() {
		if err = c.send2FAResetInitiatedNotification(ctx, token, string(constants.TokenTtlAuth), user); err != nil {
			c.log.Debug("unable to send reset 2fa notification: ", err)
			return
		}
	}()

	// add to audit log
	err = c.logUser2FAReset(ctx, user, user.Id, source)
	if err != nil {
		c.log.Debug("unable to log user 2fa reset action: %v", err)
	}

	return response.Success(constant.TwoFAResetInitiatedSuccessfully, nil)
}

// Reset2FAWithRecoveryCode handles the reset of 2FA for the user
func (c *Core) Reset2FAWithRecoveryCode(ctx context.Context, input *dtos.Reset2FADto, user *models.User, source *models.AuditSource) *response.Response {
	// validate 2fa reset token
	tokenType := constant.RedisKeyReset2FAToken.ToString()
	redisKey := fmt.Sprintf("%s:%s", tokenType, user.Email)
	valid := c.TokenService.ValidateToken(ctx, redisKey, input.Token)
	if !valid {
		return response.BadRequest(message.ErrInvalidToken, constants.HttpStatusInvalidToken)
	}

	// get business
	_, err := c.repo.GetBusiness(ctx, helpers.Map{"id": user.BusinessId})
	if err != nil {
		return response.ServerError(err)
	}

	// check if the user has completed 2FA prior now, if not, throw error
	if user.IsTwoFaSetup == nil || !(*user.IsTwoFaSetup) {
		c.log.Debug("2fa not set up")
		return response.BadRequest(message.Err2faNotSetup)
	}

	// validate that all n - recovery codes are provided in correct order
	if err = helpers.ValidateRecoveryCodesSequence(c.Config.Base64SecretKey, input.RecoveryCodes, user.TwoFaRecoveryCodes, user.Id); err != nil {
		c.log.Debug("recovery codes validation failed: %v", err)
		return response.BadRequest(message.ErrUnableToReset2fa)
	}

	key, err := c.twoFAService.GenerateNewKey(constant.TwoFAIssuer, user.Email)
	if err != nil {
		return response.ServerError(message.ErrUnableToGenerate2fa)
	}

	// update user with new encrypted codes
	update := map[string]interface{}{
		"two_fa_key":      key.Secret,
		"is_two_fa_setup": helpers.PointerBool(false),
	}

	err = c.repo.UpdateUserFields(ctx, user.Id, update)
	if err != nil {
		return response.ServerError(err)
	}

	// add to audit log
	err = c.logUser2FAReset(ctx, user, user.Id, source)
	if err != nil {
		c.log.Debug("unable to log user 2fa reset action: %v", err)
	}

	return response.Success(constant.TwoFAResetCompletedSuccessfully, dtos.TwoFADetailsResponseDto{
		QRCode: key.QRImage,
	})
}

// send transaction notification
func (c *Core) send2FAResetInitiatedNotification(ctx context.Context, token, expiresAt string, user *models.User) error {
	content := helpers.Map{
		"name":       user.FirstName,
		"token":      token,
		"expires_at": expiresAt,
		"senderName": "Vaulta Support",
		"subject":    "Account Recovery: Reset Your Two-Factor Authentication",
		"time":       helpers.FormatTime(time.Now().UTC(), "Africa/Lagos"),
	}
	emailUser := &models.NotificationUser{
		Email: user.Email,
	}
	return c.SendNotification(ctx, emailUser, constant.NotificationTemplateInitiateReset2FA, content)
}

// GetCurrencySettings retrieves the currency settings from Redis
func (c *Core) GetAllCurrencySettings(ctx context.Context) *response.Response {
	var settings map[constants.Currency]dtos.CurrencySetting
	// get existing settings
	settings, err := c.getAllCurrencySettings(ctx)
	if err != nil {
		if err == message.ErrCurrencySettingsNotFound {
			return response.BadRequest(message.ErrCurrencyNotFound)
		}
		return response.ServerError(err)
	}
	result := make(map[constants.Currency]dtos.CurrencySettingDto, len(settings))
	for key, setting := range settings {
		result[key] = setting.MapToDto()
	}
	return response.Success(constant.SettingsSuccessfullyFetched, result)
}

// GetSingleCurrencySetting retrieves a single currency setting by its code from Redis
func (c *Core) GetSingleCurrencySetting(ctx context.Context, currencyCode constants.Currency) *response.Response {
	// get existing settings
	settings, err := c.getSingleCurrencySetting(ctx, currencyCode)
	if err != nil {
		if err == message.ErrCurrencySettingsNotFound {
			return response.BadRequest(message.ErrCurrencyNotFound)
		}
		return response.ServerError(err)
	}
	return response.Success(constant.SettingsSuccessfullyFetched, settings.MapToDto())
}

// getSingleCurrencySetting retrieves a single currency setting by its code from Redis
func (c *Core) getSingleCurrencySetting(ctx context.Context, currencyCode constants.Currency) (dtos.CurrencySetting, error) {
	var settings map[constants.Currency]dtos.CurrencySetting
	// get existing settings
	settings, err := c.getAllCurrencySettings(ctx)
	if err != nil {
		if err == message.ErrCurrencySettingsNotFound {
			return dtos.CurrencySetting{}, message.ErrCurrencyNotFound
		}
		return dtos.CurrencySetting{}, err
	}

	// check if currency exists
	if setting, exists := settings[currencyCode]; exists {
		return setting, nil
	} else {
		return dtos.CurrencySetting{}, message.ErrCurrencyNotFound
	}
}

// getAllCurrencySettings retrieves all currency settings from Redis
func (c *Core) getAllCurrencySettings(ctx context.Context) (map[constants.Currency]dtos.CurrencySetting, error) {
	settings := make(map[constants.Currency]dtos.CurrencySetting)
	result := c.redisService.GetValue(ctx, constants.RedisKeyCurrencySettings.ToString())

	if result == "" {
		return nil, message.ErrCurrencySettingsNotFound
	}
	s := []byte(result)
	json.Unmarshal(s, &settings)

	return settings, nil
}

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

	// check if business has existing api key
	apiKey, err := c.repo.GetApiKey(ctx, helpers.Map{"entity_id": business.Id})
	if err != nil && !errors.Is(err, message.ErrApiKeyNotFound) {
		return response.ServerError(message.ErrSomethingWentWrong)
	}

	var (
		apiKeyObject *tokenmakerservice.ApiKeyObject
		requestKey   string
		isUpdated    bool
	)

	if apiKey == nil {
		// let's generate an api key for this business entity
		apiKeyObject, err = c.tokenMakerService.GenerateAPIKey(business.Id)
		if err != nil {
			return response.ServerError(err)
		}
		// let's create then
		apiKey, err = c.repo.CreateApiKey(ctx, &models.ApiKey{
			PublicId: apiKeyObject.Id,
			EntityId: business.Id,
			Salt:     apiKeyObject.Salt,
			Hash:     apiKeyObject.Hash,
		})
		if err != nil {
			return response.ServerError(err)
		}
		requestKey = apiKeyObject.RequestKey
	} else {
		// we currently don't support businesses having more than one api key
		// let's generate an api key for this business entity
		apiKeyObject, err = c.tokenMakerService.GenerateAPIKey(business.Id)
		if err != nil {
			return response.ServerError(err)
		}
		// let's update then
		err = c.repo.UpdateApiKeyByID(ctx, apiKey.Id, business.Id, helpers.Map{"public_id": apiKeyObject.Id, "salt": apiKeyObject.Salt, "hash": apiKeyObject.Hash})
		if err != nil {
			c.log.Debug("unable to update api key: %v", err)
			return response.ServerError(err)
		}
		requestKey = apiKeyObject.RequestKey
		isUpdated = true
	}

	// add to audit log
	if isUpdated {
		err = c.logBusinessApiKeyUpdate(ctx, user, user.Id, source)
	} else {
		err = c.logBusinessApiKeyCreated(ctx, user, user.Id, source)
	}
	if err != nil {
		c.log.Debug("unable to execute business api key action: %v", err)
	}

	return response.Success(constant.ApiKeyCreatedSuccessfully, dtos.ApiKeyResponseDto{
		ApiKey: requestKey,
	})
}
