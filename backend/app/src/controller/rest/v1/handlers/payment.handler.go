package handlers

import (
	"github.com/gin-gonic/gin"

	"backend.app/src/dtos"
	"github.com/Vaulta-Inc/go-internals/common/constants"
	"github.com/Vaulta-Inc/go-internals/common/helpers"
	"github.com/Vaulta-Inc/go-internals/models"
	"github.com/Vaulta-Inc/go-internals/response"
)

func (h *Handler) TestDebitBalance(c *gin.Context) {
	var input dtos.TransferDto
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

	admin := c.MustGet("authUser").(*models.User)
	result := h.core.TestDebitBalance(c, &input, admin)
	c.JSON(result.Code, result)
}

// @Tags Crypto Wallet
// @Summary Transfer Crypto Funds
// @Description Transfers from crypto wallet to the other
// @Accept  json
// @Produce  json
// @Param   request   body     dtos.TransferCryptoFundsDto   true  "data to transfer crypto funds"
// @Success 201 {object} response.Response{data=models.Transaction} "desc"
// @Failure 400 {object} map[string]interface{} "Invalid input"
// @Failure 401 {object} map[string]interface{} "Unauthorized"
// @Router /v1/payments/crypto-transfer [post]
func (h *Handler) TransferCryptoFunds(c *gin.Context) {
	var input dtos.TransferCryptoFundsDto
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
	result := h.core.TransferCryptoFunds(c, &input, user, getSource(c))
	c.JSON(result.Code, result)
}
