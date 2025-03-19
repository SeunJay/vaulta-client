package handlers

import (
	"strings"

	"backend.app/src/dtos"
	"github.com/Vaulta-Inc/go-internals/common/constants"
	"github.com/Vaulta-Inc/go-internals/common/helpers"
	"github.com/Vaulta-Inc/go-internals/response"

	"github.com/Vaulta-Inc/go-internals/models"

	"github.com/gin-gonic/gin"
)

// @Tags Auth
// @Summary Invites User to the System
// @Schemes
// @Description Invites User to the System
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
// @Summary Accept Invitation
// @Schemes
// @Description Accepts user invitation
// @Param   request   body     models.AcceptInviteDto   true  "user's info"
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
// @Summary Confirm Login Token
// @Schemes
// @Description Confirms The Login Token
// @Param   request   body     dtos.ConfirmLoginDto   true  "admin's email and token"
// @Accept json
// @Produce json
// @Success 200 {object} response.Response{data=models.AuthenticatedAdmin} "desc"
// @Router /auth/login [patch]
func (h *Handler) ConfirmLoginToken(c *gin.Context) {
	var input dtos.ConfirmLoginDto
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
	result := h.core.ConfirmLoginToken(c, &input, getSource(c))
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
	admin := c.MustGet("authUser").(*models.User)
	result := response.Success("successfully fetched user", admin)
	c.JSON(result.Code, result)
}
