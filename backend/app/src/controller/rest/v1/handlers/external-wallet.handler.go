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

// @Tags External Wallet
// @Summary Create External Wallet
// @Description Creates a new external wallet
// @Accept  json
// @Produce  json
// @Param   request   body     dtos.CreateExternalWalletDto   true  "data to create an external wallet"
// @Success 201 {object} response.Response{data=models.ExternalWallet} "desc"
// @Failure 400 {object} map[string]interface{} "Invalid input"
// @Failure 401 {object} map[string]interface{} "Unauthorized"
// @Router /v1/external-wallet [post]
func (h *Handler) CreateExternalWallet(c *gin.Context) {
	var input dtos.CreateExternalWalletDto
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
	result := h.core.CreateExternalWallet(c, &input, user, getSource(c))
	c.JSON(result.Code, result)
}

// @Tags External Wallet
// @Summary Gets All External Wallets
// @Description Gets all external Wallets
// @Accept  json
// @Produce  json
// @Param   request   body     models.APIPagingDto   true  "data to query for all "
// @Success 200 {string} {object} response.Response{data=dtos.ExternalWalletsResponseDto} "desc"
// @Failure 400 {object} map[string]interface{} "Invalid input"
// @Failure 401 {object} map[string]interface{} "Unauthorized"
// @Router /v1/external-wallet [get]
func (h *Handler) GetAllExternalWallets(c *gin.Context) {
	query := getPagingInfo(c)
	user := c.MustGet("authUser").(*models.User)
	result := h.core.GetExternalWallets(c, user, &query)
	c.JSON(result.Code, result)
}

// @Tags External Wallet
// @Summary Gets Single External Wallet
// @Description Gets a Single external wallet
// @Accept  json
// @Produce  json
// @Param   id   path     string   true  "External Wallet Id"
// @Success 200 {string} {object} response.Response{data=dtos.ExternalWalletResponseDto} "desc"
// @Failure 400 {object} map[string]interface{} "Invalid input"
// @Failure 401 {object} map[string]interface{} "Unauthorized"
// @Router /v1/external-wallet/{id} [get]
func (h *Handler) GetSingleExternalWallet(c *gin.Context) {
	id, err := uuid.Parse(c.Param("id"))
	if err != nil {
		result := response.BadRequest(err, constants.HttpStatusInvalidInput)
		c.JSON(result.Code, result)
		return
	}
	user := c.MustGet("authUser").(*models.User)
	result := h.core.GetSingleExternalWallet(c, id, user.BusinessId)
	c.JSON(result.Code, result)
}

// @Tags External Wallet
// @Summary Toggle External Wallet Status
// @Description Toggles a External Wallet Status
// @Accept  json
// @Produce  json
// @Param   id   path     string   true  "External Wallet Id"
// @Success 200 {string} {object} response.Response{} "desc"
// @Failure 400 {object} map[string]interface{} "Invalid input"
// @Failure 401 {object} map[string]interface{} "Unauthorized"
// @Router /v1/external-wallet/{id}/toggle [patch]
func (h *Handler) ToggleExternalWalletStatus(c *gin.Context) {
	id, err := uuid.Parse(c.Param("id"))
	if err != nil {
		result := response.BadRequest(err, constants.HttpStatusInvalidInput)
		c.JSON(result.Code, result)
		return
	}

	user := c.MustGet("authUser").(*models.User)
	result := h.core.ToggleExternalWalletStatus(c, id, user, getSource(c))
	c.JSON(result.Code, result)
}
