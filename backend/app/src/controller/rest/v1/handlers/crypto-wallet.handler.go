package handlers

import (
	"github.com/gin-gonic/gin"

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
