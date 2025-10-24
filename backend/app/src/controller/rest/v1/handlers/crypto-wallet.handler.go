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

// @Tags Crypto Wallet
// @Summary Create Crypto Wallet
// @Description Creates a new crypto wallet
// @Accept  json
// @Produce  json
// @Param   request   body     dtos.CreateCryptoWalletDto   true  "data to create a crypto wallet"
// @Success 201 {object} response.Response{data=models.CryptoWallet} "desc"
// @Failure 400 {object} map[string]interface{} "Invalid input"
// @Failure 401 {object} map[string]interface{} "Unauthorized"
// @Router /v1/crypto-wallet [post]
func (h *Handler) CreateCryptoWallet(c *gin.Context) {
	var input dtos.CreateCryptoWalletDto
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
	result := h.core.CreateCryptoWallet(c, &input, user, getSource(c))
	c.JSON(result.Code, result)
}

// @Tags Crypto Wallet
// @Summary Gets All Crypto Wallets
// @Description Gets all Crypto Wallets
// @Accept  json
// @Produce  json
// @Param   request   body     models.APIPagingDto   true  "data to query for all "
// @Success 200 {string} {object} response.Response{data=dtos.CryptoWalletsResponseDto} "desc"
// @Failure 400 {object} map[string]interface{} "Invalid input"
// @Failure 401 {object} map[string]interface{} "Unauthorized"
// @Router /v1/crypto-wallet [get]
func (h *Handler) GetAllCryptoWallets(c *gin.Context) {
	query := getPagingInfo(c)
	user := c.MustGet("authUser").(*models.User)
	result := h.core.GetCryptoWallets(c, user, &query)
	c.JSON(result.Code, result)
}

// @Tags Crypto Wallet
// @Summary Gets All Crypto Wallets
// @Description Gets all Crypto Wallets
// @Accept  json
// @Produce  json
// @Param   request   body     models.APIPagingDto   true  "data to query for all "
// @Success 200 {string} {object} response.Response{data=dtos.ApiCryptoWalletsDto} "desc"
// @Failure 400 {object} map[string]interface{} "Invalid input"
// @Failure 401 {object} map[string]interface{} "Unauthorized"
// @Router /v1/api/crypto-wallet [get]
func (h *Handler) ApiGetAllCryptoWallets(c *gin.Context) {
	query := getPagingInfo(c)
	business := c.MustGet("authBusiness").(*models.Business)
	result := h.core.ApiGetCryptoWallets(c, business, &query)
	c.JSON(result.Code, result)
}

// @Tags Crypto Wallet
// @Summary Gets Single Crypto Wallet
// @Description Gets a Single crypto wallet
// @Accept  json
// @Produce  json
// @Param   id   path     string   true  "Crypto Wallet Id"
// @Success 200 {string} {object} response.Response{data=dtos.CryptoWalletResponseDto} "desc"
// @Failure 400 {object} map[string]interface{} "Invalid input"
// @Failure 401 {object} map[string]interface{} "Unauthorized"
// @Router /v1/crypto-wallet/{id} [get]
func (h *Handler) GetSingleCryptoWallet(c *gin.Context) {
	id, err := uuid.Parse(c.Param("id"))
	if err != nil {
		result := response.BadRequest(err, constants.HttpStatusInvalidInput)
		c.JSON(result.Code, result)
		return
	}
	user := c.MustGet("authUser").(*models.User)
	result := h.core.GetSingleCryptoWallet(c, id, user)
	c.JSON(result.Code, result)
}

// @Tags Crypto Wallet
// @Summary Gets Single Crypto Wallet
// @Description Gets a Single crypto wallet
// @Accept  json
// @Produce  json
// @Param   id   path     string   true  "Crypto Wallet Id"
// @Success 200 {string} {object} response.Response{data=dtos.ApiCryptoWalletDto} "desc"
// @Failure 400 {object} map[string]interface{} "Invalid input"
// @Failure 401 {object} map[string]interface{} "Unauthorized"
// @Router /v1/api/crypto-wallet/{id} [get]
func (h *Handler) ApiGetSingleCryptoWallet(c *gin.Context) {
	id, err := uuid.Parse(c.Param("id"))
	if err != nil {
		result := response.BadRequest(err, constants.HttpStatusInvalidInput)
		c.JSON(result.Code, result)
		return
	}
	business := c.MustGet("authBusiness").(*models.Business)
	result := h.core.ApiGetSingleCryptoWallet(c, id, business)
	c.JSON(result.Code, result)
}
