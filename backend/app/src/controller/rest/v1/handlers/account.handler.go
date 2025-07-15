package handlers

import (
	"github.com/gin-gonic/gin"
	"github.com/google/uuid"

	"backend.app/src/dtos"
	"github.com/Vaulta-Inc/go-internals/common/constants"
	"github.com/Vaulta-Inc/go-internals/common/helpers"
	"github.com/Vaulta-Inc/go-internals/models"
	"github.com/Vaulta-Inc/go-internals/response"
)

// @Tags Account
// @Summary Create Account
// @Description Creates an account
// @Accept  json
// @Produce  json
// @Param   request   body     dtos.CreateAccountDto   true  "data to create an account"
// @Success 201 {object} response.Response{data=dtos.AccountResponseDto} "desc"
// @Failure 400 {object} map[string]interface{} "Invalid input"
// @Failure 401 {object} map[string]interface{} "Unauthorized"
// @Router /v1/account [post]
func (h *Handler) CreateAccount(c *gin.Context) {
	var input dtos.CreateAccountDto
	// bind input
	if err := c.BindJSON(&input); err != nil {
		result := response.BadRequest(err, constants.HttpStatusInvalidInput)
		c.JSON(result.Code, result)
		return
	}
	if inputErrors := helpers.ValidateInput(input); inputErrors != nil {
		result := response.BadRequest(inputErrors, constants.HttpStatusInvalidInput)
		c.JSON(result.Code, result)
		return
	}
	user := c.MustGet("authUser").(*models.User)
	result := h.core.CreateAccount(c, &input, user, getSource(c))
	c.JSON(result.Code, result)
}

// @Tags Account
// @Summary Create Account Request
// @Description Creates a request for an account
// @Accept  json
// @Produce  json
// @Param   request   body     dtos.CreateAccountDto   true  "data to create an account"
// @Success 201 {object} response.Response{data=dtos.AccountResponseDto} "desc"
// @Failure 400 {object} map[string]interface{} "Invalid input"
// @Failure 401 {object} map[string]interface{} "Unauthorized"
// @Router /v1/account/request [post]
func (h *Handler) CreateAccountRequest(c *gin.Context) {
	var input dtos.CreateAccountDto
	// bind input
	if err := c.BindJSON(&input); err != nil {
		result := response.BadRequest(err, constants.HttpStatusInvalidInput)
		c.JSON(result.Code, result)
		return
	}
	if inputErrors := helpers.ValidateInput(input); inputErrors != nil {
		result := response.BadRequest(inputErrors, constants.HttpStatusInvalidInput)
		c.JSON(result.Code, result)
		return
	}
	user := c.MustGet("authUser").(*models.User)
	result := h.core.CreateAccountRequest(c, &input, user, getSource(c))
	c.JSON(result.Code, result)
}

// @Tags Account
// @Summary Gets All Accounts
// @Description Gets all Accounts
// @Accept  json
// @Produce  json
// @Param   request   body     models.APIPagingDto   true  "data to query for all "
// @Success 200 {string} {object} response.Response{data=dtos.AccountsResponseDto} "desc"
// @Failure 400 {object} map[string]interface{} "Invalid input"
// @Failure 401 {object} map[string]interface{} "Unauthorized"
// @Router /v1/account [get]
func (h *Handler) GetAllAccounts(c *gin.Context) {
	query := getPagingInfo(c)
	user := c.MustGet("authUser").(*models.User)
	result := h.core.GetAccounts(c, user, &query)
	c.JSON(result.Code, result)
}

// @Tags Account
// @Summary Gets Single Account
// @Description Gets a Single Account
// @Accept  json
// @Produce  json
// @Param   id   path     string   true  "Account Id"
// @Success 200 {string} {object} response.Response{data=dtos.AccountResponseDto} "desc"
// @Failure 400 {object} map[string]interface{} "Invalid input"
// @Failure 401 {object} map[string]interface{} "Unauthorized"
// @Router /v1/account/{id} [get]
func (h *Handler) GetSingleAccount(c *gin.Context) {
	id, err := uuid.Parse(c.Param("id"))
	if err != nil {
		result := response.BadRequest(err, constants.HttpStatusInvalidInput)
		c.JSON(result.Code, result)
		return
	}
	user := c.MustGet("authUser").(*models.User)
	result := h.core.GetSingleAccount(c, id, user, getSource(c))
	c.JSON(result.Code, result)
}
