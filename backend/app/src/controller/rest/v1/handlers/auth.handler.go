package handlers

import (
	"fmt"
	"strings"

	"github.com/gin-gonic/gin"

	"backend.app/src/common/message"
	"backend.app/src/dtos"
	"github.com/Vaulta-Inc/go-internals/common/constants"
	"github.com/Vaulta-Inc/go-internals/common/helpers"
	"github.com/Vaulta-Inc/go-internals/models"
	"github.com/Vaulta-Inc/go-internals/response"
)

// @Tags Auth
// @Summary Sign Up Business
// @Schemes
// @Description Signs Up Business
// @Param   request   body     dtos.SignUpBusinessDto   true  "data object to sign up a business"
// @Accept json
// @Produce json
// @Success 200 {object} response.Response{} "desc"
// @Router /v1/auth/business-sign-up [post]
func (h *Handler) SignUpBusiness(c *gin.Context) {
	var input dtos.SignUpBusinessDto
	var result *response.Response
	// bind input
	if err := c.BindJSON(&input); err != nil {
		result = response.BadRequest(err, constants.HttpStatusInvalidInput)
		c.JSON(result.Code, result)
		return
	}
	input.Email = strings.ToLower(input.Email)
	fmt.Println(input)
	inputErrors := helpers.ValidateInput(input)
	if inputErrors != nil {
		result = response.BadRequest(inputErrors, constants.HttpStatusInvalidInput)
		c.JSON(result.Code, result)
		return
	}

	// send to core
	result = h.core.SignUpBusiness(c, &input)
	c.JSON(result.Code, result)
}

// @Tags Auth
// @Summary Resend Business Email Confirmation
// @Schemes
// @Description Re sends Business Email Confirmation
// @Param   request   body     dtos.EmailDto   true  "data to resend a business' confirmation email"
// @Accept json
// @Produce json
// @Success 200 {object} response.Response{} "desc"
// @Router /auth/resend-confirmation-email [patch]
func (h *Handler) ResendBusinessEmailConfirmation(c *gin.Context) {
	var input dtos.EmailDto
	var result *response.Response
	// bind input
	if err := c.BindJSON(&input); err != nil {
		result = response.BadRequest(err, constants.HttpStatusInvalidInput)
		c.JSON(result.Code, result)
		return
	}
	input.Email = strings.ToLower(input.Email)
	inputErrors := helpers.ValidateInput(input)
	if inputErrors != nil {
		result = response.BadRequest(inputErrors, constants.HttpStatusInvalidInput)
		c.JSON(result.Code, result)
		return
	}

	// send to core
	result = h.core.ResendBusinessEmailConfirmation(c, &input)
	c.JSON(result.Code, result)
}

// @Tags Auth
// @Summary Verify Business Email
// @Schemes
// @Description Verifies a business' email with token   "data to verify a business' email"
// @Param   request   body     dtos.EmailTokenDto   true  "data to verify a business' confirmation email"
// @Accept json
// @Produce json
// @Success 200 {object} response.Response{} "desc"
// @Router /auth/confirm-email [patch]
func (h *Handler) VerifyBusinessEmail(c *gin.Context) {
	var input dtos.EmailTokenDto
	var result *response.Response
	// bind input
	if err := c.BindJSON(&input); err != nil {
		result = response.BadRequest(err, constants.HttpStatusInvalidInput)
		c.JSON(result.Code, result)
		return
	}
	input.Email = strings.ToLower(input.Email)
	inputErrors := helpers.ValidateInput(input)
	if inputErrors != nil {
		result = response.BadRequest(inputErrors, constants.HttpStatusInvalidInput)
		c.JSON(result.Code, result)
		return
	}

	// send to core
	result = h.core.VerifyBusinessEmail(c, &input)
	c.JSON(result.Code, result)
}

// @Tags Auth
// @Summary Send Password Reset Token
// @Description Sends Password Reset Token
// @Schemes
// @Param   request   body     dtos.EmailDto   true  "data to send password reset token"
// @Accept json
// @Produce json
// @Success 200 {object} response.Response{} "desc"
// @Router /auth/reset-password [patch]
func (h *Handler) SendResetPasswordToken(c *gin.Context) {
	var input dtos.EmailDto
	var result *response.Response
	// bind input
	if err := c.BindJSON(&input); err != nil {
		result = response.BadRequest(err, constants.HttpStatusInvalidInput)
		c.JSON(result.Code, result)
		return
	}
	input.Email = strings.ToLower(input.Email)
	inputErrors := helpers.ValidateInput(input)
	if inputErrors != nil {
		result = response.BadRequest(inputErrors, constants.HttpStatusInvalidInput)
		c.JSON(result.Code, result)
		return
	}
	// send to core
	result = h.core.SendResetPasswordToken(c, input.Email)
	c.JSON(result.Code, result)
}

// @Tags Auth
// @Summary Reset Password
// @Description Reset a user's Password
// @Schemes
// @Param   request   body     dtos.ResetPasswordDto   true  "data to reset a user's password"
// @Accept json
// @Produce json
// @Success 200 {object} response.Response{} "desc"
// @Router /auth/reset-password [put]
func (h *Handler) ResetPassword(c *gin.Context) {
	var input dtos.ResetPasswordDto
	var result *response.Response
	// bind input
	if err := c.BindJSON(&input); err != nil {
		result = response.BadRequest(err, constants.HttpStatusInvalidInput)
		c.JSON(result.Code, result)
		return
	}
	input.Email = strings.ToLower(input.Email)
	inputErrors := helpers.ValidateInput(input)
	if inputErrors != nil {
		result = response.BadRequest(inputErrors, constants.HttpStatusInvalidInput)
		c.JSON(result.Code, result)
		return
	}
	// send to core
	result = h.core.ResetPassword(c, &input)
	c.JSON(result.Code, result)
}

// @Tags Auth
// @Summary Change Password
// @Description Changes a user's Password
// @Schemes
// @Param   request   body     dtos.ChangePasswordDto   true  "data to change a user's password"
// @Accept json
// @Produce json
// @Success 200 {object} response.Response{} "desc"
// @Router /auth/change-password [patch]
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

// @Tags Auth
// @Summary Invites a User for a business
// @Schemes
// @Description Invites User for a business
// @Param   request   body     dtos.InviteUserDto   true  "user's email"
// @Accept json
// @Produce json
// @Success 200 {object} response.Response{} "desc"
// @Router /auth/invite-user [post]
func (h *Handler) InviteUser(c *gin.Context) {
	var input dtos.InviteUserDto
	var result *response.Response
	// bind input
	if err := c.BindJSON(&input); err != nil {
		result = response.BadRequest(err, constants.HttpStatusInvalidInput)
		c.JSON(result.Code, result)
		return
	}
	input.Email = strings.ToLower(input.Email)
	inputErrors := helpers.ValidateInput(input)
	if inputErrors != nil {
		result = response.BadRequest(inputErrors, constants.HttpStatusInvalidInput)
		c.JSON(result.Code, result)
		return
	}
	user := c.MustGet("authUser").(*models.User)
	// send to core
	result = h.core.InviteUser(c, user, &input, getSource(c))
	c.JSON(result.Code, result)
}

// @Tags Auth
// @Summary Invites Collaborator to the application for a business
// @Schemes
// @Description Invite a Collaborator to the application for a business
// @Param   request   body     dtos.EmailDto   true  "user's email"
// @Accept json
// @Produce json
// @Success 200 {object} response.Response{} "desc"
// @Router /auth/invite-collaborator [post]
func (h *Handler) InviteCollaborator(c *gin.Context) {
	var input dtos.EmailDto
	var result *response.Response
	// bind input
	if err := c.BindJSON(&input); err != nil {
		result = response.BadRequest(err, constants.HttpStatusInvalidInput)
		c.JSON(result.Code, result)
		return
	}
	input.Email = strings.ToLower(input.Email)
	inputErrors := helpers.ValidateInput(input)
	if inputErrors != nil {
		result = response.BadRequest(inputErrors, constants.HttpStatusInvalidInput)
		c.JSON(result.Code, result)
		return
	}
	user := c.MustGet("authUser").(*models.User)
	// send to core
	result = h.core.InviteCollaborator(c, user, &input, getSource(c))
	c.JSON(result.Code, result)
}

// @Tags Auth
// @Summary Accept Invitation
// @Schemes
// @Description Accepts user invitation
// @Param   request   body     dtos.AcceptInviteDto   true  "user's info"
// @Accept json
// @Produce json
// @Success 200 {object} response.Response{} "desc"
// @Router /auth/accept-invite [patch]
func (h *Handler) AcceptInvitation(c *gin.Context) {
	var input dtos.AcceptInviteDto
	var result *response.Response
	// bind input
	if err := c.BindJSON(&input); err != nil {
		result = response.BadRequest(err, constants.HttpStatusInvalidInput)
		c.JSON(result.Code, result)
		return
	}
	if err := helpers.ValidateInput(input); err != nil {
		result = response.BadRequest(err, constants.HttpStatusInvalidInput)
		c.JSON(result.Code, result)
		return
	}
	user := c.MustGet("stateTokenUser").(*models.User)
	// send to core
	result = h.core.AcceptInvite(c, user, &input, getSource(c))
	c.JSON(result.Code, result)
}

// @Tags Auth
// @Summary Signs user in
// @Schemes
// @Description Signs admin user in
// @Param   request   body     dtos.SignInDto   true  "user's email and password"
// @Accept json
// @Produce json
// @Success 200 {object} response.Response{} "desc"
// @Router /auth/login [post]
func (h *Handler) Login(c *gin.Context) {
	var input dtos.SignInDto
	// bind input
	if err := c.BindJSON(&input); err != nil {
		result := response.BadRequest(err, constants.HttpStatusInvalidInput)
		c.JSON(result.Code, result)
		return
	}
	input.Email = strings.ToLower(input.Email)
	if err := helpers.ValidateInput(input); err != nil {
		result := response.BadRequest(err, constants.HttpStatusInvalidInput)
		c.JSON(result.Code, result)
		return
	}
	// send to core
	result := h.core.Login(c, input, getSource(c))
	c.JSON(result.Code, result)
}

// @Tags Auth
// @Summary Gets Logged In user
// @Schemes
// @Description Gets Logged In user
// @Accept json
// @Produce json
// @Success 200 {object} response.Response "desc"
// @Router /auth/self [get]
func (h *Handler) Me(c *gin.Context) {
	user := c.MustGet("authUser").(*models.User)
	result := response.Success("successfully fetched user", user)
	c.JSON(result.Code, result)
}

// @Tags Auth
// @Summary Initiate 2FA
// @Schemes
// @Description Initiates 2FA
// @Param   request   body     dtos.Initiate2FADto   true  "user's email"
// @Accept json
// @Produce json
// @Success 200 {object} response.Responsed{dtos.TwoFADetailsResponseDto} "desc"
// @Router /auth/initiate-2fa [post]
func (h *Handler) Initiate2FA(c *gin.Context) {
	var input dtos.Initiate2FADto
	// bind input
	if err := c.BindJSON(&input); err != nil {
		result := response.BadRequest(err, constants.HttpStatusInvalidInput)
		c.JSON(result.Code, result)
		return
	}
	input.Email = strings.ToLower(input.Email)
	if err := helpers.ValidateInput(input); err != nil {
		result := response.BadRequest(err, constants.HttpStatusInvalidInput)
		c.JSON(result.Code, result)
		return
	}

	user := c.MustGet("authUser").(*models.User)
	// confirm it's the same email with the one in the token
	if user.Email != input.Email {
		err := message.ErrEmailDoesNotMatch
		result := response.BadRequest(err, constants.HttpStatusInvalidInput)
		c.JSON(result.Code, result)
	}

	// send to core
	result := h.core.Initiate2FA(c, input, getSource(c))
	c.JSON(result.Code, result)
}

// @Tags Auth
// @Summary Complete 2FA
// @Schemes
// @Description Completes 2FA setup
// @Param   request   body     dtos.Confirm2FADto   true  "user's email and 2FA code"
// @Accept json
// @Produce json
// @Success 200 {object} response.Response{dtos.TwoFARecoveryCodesResponseDto} "desc"
// @Router /auth/complete-2fa [post]
func (h *Handler) Complete2FA(c *gin.Context) {
	var input dtos.Confirm2FADto
	// bind input
	if err := c.BindJSON(&input); err != nil {
		result := response.BadRequest(err, constants.HttpStatusInvalidInput)
		c.JSON(result.Code, result)
		return
	}
	input.Email = strings.ToLower(input.Email)
	if err := helpers.ValidateInput(input); err != nil {
		result := response.BadRequest(err, constants.HttpStatusInvalidInput)
		c.JSON(result.Code, result)
		return
	}

	user := c.MustGet("authUser").(*models.User)
	// confirm it's the same email with the one in the token
	if user.Email != input.Email {
		err := message.ErrEmailDoesNotMatch
		result := response.BadRequest(err, constants.HttpStatusInvalidInput)
		c.JSON(result.Code, result)
	}

	// send to core
	result := h.core.Complete2FA(c, input, getSource(c))
	c.JSON(result.Code, result)
}

// @Tags Auth
// @Summary Verify 2FA
// @Schemes
// @Description Verifies 2FA
// @Param   request   body     dtos.Confirm2FADto   true  "user's email and 2FA code"
// @Accept json
// @Produce json
// @Success 200 {object} response.Response{} "desc"
// @Router /auth/verify-2fa [post]
func (h *Handler) Verify2FA(c *gin.Context) {
	var input dtos.Confirm2FADto
	// bind input
	if err := c.BindJSON(&input); err != nil {
		result := response.BadRequest(err, constants.HttpStatusInvalidInput)
		c.JSON(result.Code, result)
		return
	}
	input.Email = strings.ToLower(input.Email)
	if err := helpers.ValidateInput(input); err != nil {
		result := response.BadRequest(err, constants.HttpStatusInvalidInput)
		c.JSON(result.Code, result)
		return
	}

	user := c.MustGet("authUser").(*models.User)
	// confirm it's the same email with the one in the token
	if user.Email != input.Email {
		err := message.ErrEmailDoesNotMatch
		result := response.BadRequest(err, constants.HttpStatusInvalidInput)
		c.JSON(result.Code, result)
	}

	// send to core
	result := h.core.Verify2FA(c, input, getSource(c))
	c.JSON(result.Code, result)
}
