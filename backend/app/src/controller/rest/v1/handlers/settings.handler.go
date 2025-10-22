package handlers

import (
	"github.com/gin-gonic/gin"

	"backend.app/src/common/message"
	"backend.app/src/dtos"
	"github.com/Vaulta-Inc/go-internals/common/constants"
	"github.com/Vaulta-Inc/go-internals/common/helpers"
	"github.com/Vaulta-Inc/go-internals/models"
	"github.com/Vaulta-Inc/go-internals/response"
)

// @Tags Settings
// @Summary Change Password
// @Description Changes a user's Password
// @Schemes
// @Param   request   body     dtos.ChangePasswordDto   true  "data to change a user's password"
// @Accept json
// @Produce json
// @Success 200 {object} response.Response{} "desc"
// @Router /settings/change-password [patch]
func (h *Handler) ChangePassword(c *gin.Context) {
	var input dtos.ChangePasswordDto
	var result *response.Response
	// bind input
	if err := c.BindJSON(&input); err != nil {
		result = response.BadRequest(err, constants.HttpStatusInvalidInput)
		c.JSON(result.Code, result)
		return
	}

	inputErrors := helpers.ValidateInput(input)
	if inputErrors != nil {
		result = response.BadRequest(inputErrors, constants.HttpStatusInvalidInput)
		c.JSON(result.Code, result)
		return
	}
	user := c.MustGet("authUser").(*models.User)
	// send to core
	result = h.core.ChangePassword(c, &input, user)
	c.JSON(result.Code, result)
}

// @Tags Settings
// @Summary Initiate 2FA
// @Schemes
// @Description Initiates 2FA
// @Accept json
// @Produce json
// @Success 200 {object} response.Response{data=dtos.TwoFADetailsResponseDto} "desc"
// @Router /settings/initiate-2fa [post]
func (h *Handler) Initiate2FA(c *gin.Context) {
	user := c.MustGet("authUser").(*models.User)

	// send to core
	result := h.core.Initiate2FA(c, user, getSource(c))
	c.JSON(result.Code, result)
}

// @Tags Settings
// @Summary Complete 2FA
// @Schemes
// @Description Completes 2FA setup
// @Param   request   body     dtos.Confirm2FADto   true  "2FA code"
// @Accept json
// @Produce json
// @Success 200 {object} response.Response{data=dtos.TwoFARecoveryCodesResponseDto} "desc"
// @Router /settings/complete-2fa [post]
func (h *Handler) Complete2FA(c *gin.Context) {
	var input dtos.Confirm2FADto
	// bind input
	if err := c.BindJSON(&input); err != nil {
		result := response.BadRequest(err, constants.HttpStatusInvalidInput)
		c.JSON(result.Code, result)
		return
	}
	if err := helpers.ValidateInput(input); err != nil {
		result := response.BadRequest(err, constants.HttpStatusInvalidInput)
		c.JSON(result.Code, result)
		return
	}

	user := c.MustGet("authUser").(*models.User)

	// send to core
	result := h.core.Complete2FA(c, user, &input, getSource(c))
	c.JSON(result.Code, result)
}

// @Tags Settings
// @Summary Initiate 2FA Reset
// @Schemes
// @Description Initiates 2FA Reset
// @Accept json
// @Produce json
// @Success 200 {object} response.Response{} "desc"
// @Router /settings/reset-2fa/initiate [post]
func (h *Handler) Initiate2FAReset(c *gin.Context) {
	user := c.MustGet("authUser").(*models.User)

	// send to core
	result := h.core.InitiateReset2FA(c, user, getSource(c))
	c.JSON(result.Code, result)
}

// @Tags Settings
// @Summary Complete 2FA Reset
// @Schemes
// @Description Completes Reseting 2FA
// @Param   request   body     dtos.Reset2FADto   true  "recovery code"
// @Accept json
// @Produce json
// @Success 200 {object} response.Response{} "desc"
// @Router /settings/reset-2fa/complete [post]
func (h *Handler) Complete2FAReset(c *gin.Context) {
	var input dtos.Reset2FADto
	// bind input
	if err := c.BindJSON(&input); err != nil {
		result := response.BadRequest(err, constants.HttpStatusInvalidInput)
		c.JSON(result.Code, result)
		return
	}
	if err := helpers.ValidateInput(input); err != nil {
		result := response.BadRequest(err, constants.HttpStatusInvalidInput)
		c.JSON(result.Code, result)
		return
	}

	user := c.MustGet("authUser").(*models.User)

	// send to core
	result := h.core.Reset2FAWithRecoveryCode(c, &input, user, getSource(c))
	c.JSON(result.Code, result)
}

// @Tags Setting
// @Summary Get All Currency Settings
// @Description Gets all currency settings
// @Accept  json
// @Produce  json
// @Success 200 {string} {object} response.Response{} "desc"
// @Failure 400 {object} map[string]interface{} "Invalid input"
// @Failure 401 {object} map[string]interface{} "Unauthorized"
// @Router /v1/settings/currency [get]
func (h *Handler) GetAllCurrencySettings(c *gin.Context) {
	result := h.core.GetAllCurrencySettings(c)
	c.JSON(result.Code, result)
}

// @Tags Setting
// @Summary Get Single Currency Setting
// @Description Gets a single currency setting by its code
// @Accept  json
// @Produce  json
// @Param   code   path     string   true  "Currency Code"
// @Success 200 {string} {object} response.Response{} "desc"
// @Failure 400 {object} map[string]interface{} "Invalid input"
// @Failure 401 {object} map[string]interface{} "Unauthorized"
// @Router /v1/settings/currency/{code} [get]
func (h *Handler) GetSingleCurrencySetting(c *gin.Context) {
	currencyCode := c.Param("code")
	if currencyCode == "" {
		result := response.BadRequest(message.ErrInvalidCurrencyCode, constants.HttpStatusInvalidInput)
		c.JSON(result.Code, result)
		return
	}

	var input dtos.CurrencyDto
	input.Currency = constants.Currency(currencyCode)

	if inputErrors := helpers.ValidateInput(input); inputErrors != nil {
		result := response.BadRequest(inputErrors, constants.HttpStatusInvalidInput)
		c.JSON(result.Code, result)
		return
	}

	result := h.core.GetSingleCurrencySetting(c, input.Currency)
	c.JSON(result.Code, result)
}

// @Tags Settings
// @Summary Generate Api Key
// @Schemes
// @Description Generates Api Key
// @Param   request   body     dtos.Confirm2FADto   true  "2fa code"
// @Accept json
// @Produce json
// @Success 200 {object} response.Response{data=dtos.ApiKeyResponseDto} "desc"
// @Router /settings/api-key [post]
func (h *Handler) GenerateApiKey(c *gin.Context) {
	var input dtos.Confirm2FADto
	// bind input
	if err := c.BindJSON(&input); err != nil {
		result := response.BadRequest(err, constants.HttpStatusInvalidInput)
		c.JSON(result.Code, result)
		return
	}
	if err := helpers.ValidateInput(input); err != nil {
		result := response.BadRequest(err, constants.HttpStatusInvalidInput)
		c.JSON(result.Code, result)
		return
	}
	user := c.MustGet("authUser").(*models.User)

	result := h.core.GenerateApiKey(c, &input, user, getSource(c))
	c.JSON(result.Code, result)
}
