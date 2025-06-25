package handlers

import (
	"backend.app/src/common/constant"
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

// @Tags Payments
// @Summary Internal Crypto Wallet To Wallet Transfer
// @Description Transfers between internal crypto wallets
// @Accept  json
// @Produce  json
// @Param   request   body     dtos.CryptoWalletToWalletTransferDto   true  "data to transfer between internal crypto wallets"
// @Success 201 {object} response.Response{data=models.Transaction} "desc"
// @Failure 400 {object} map[string]interface{} "Invalid input"
// @Failure 401 {object} map[string]interface{} "Unauthorized"
// @Router /v1/payments/wallet-to-wallet [post]
func (h *Handler) CryptoWalletToWalletTransfer(c *gin.Context) {
	var input dtos.CryptoWalletToWalletTransferDto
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
	result := h.core.CryptoWalletToWalletTransfer(c, &input, user, getSource(c))
	c.JSON(result.Code, result)
}

// @Tags Payments
// @Summary Crypto Internal Wallet To External Wallet Transfer
// @Description Transfers from internal crypto wallet to exteral wallets
// @Accept  json
// @Produce  json
// @Param   request   body    dtos.CryptoWalletToExternalWalletTransferDto   true  "ata to transfer from internal crypto wallet to external wallet"
// @Success 201 {object} response.Response{data=models.Transaction} "desc"
// @Failure 400 {object} map[string]interface{} "Invalid input"
// @Failure 401 {object} map[string]interface{} "Unauthorized"
// @Router /v1/payments/crypto/wallet-to-external [post]
func (h *Handler) CryptoWalletToExternalWalletTransfer(c *gin.Context) {
	var input dtos.CryptoWalletToExternalWalletTransferDto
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
	result := h.core.CryptoWalletToExternalWalletTransfer(c, &input, user, getSource(c))
	c.JSON(result.Code, result)
}

// @Tags Payments
// @Summary Single Payout
// @Description Transfers funds to an external bank account
// @Accept  json
// @Produce  json
// @Param   request   body     dtos.SinglePayOutDto   true  "data to transfer external accounts"
// @Success 201 {object} response.Response{} "desc"
// @Failure 400 {object} map[string]interface{} "Invalid input"
// @Failure 401 {object} map[string]interface{} "Unauthorized"
// @Router /v1/payments/account/single-payout [post]
func (h *Handler) SinglePayOut(c *gin.Context) {
	var input dtos.SinglePayOutDto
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
	result := h.core.SendSinglePayout(c, &input, user, getSource(c))
	c.JSON(result.Code, result)
}

// @Tags Payments
// @Summary Fiat to Crypto Transfer
// @Description Initiates a fiat to crypto transfer
// @Accept  json
// @Produce  json
// @Param   request   body    dtos.InstantFiatToCryptoTransferDto   true  "data to initiate fiat to crypto transfer"
// @Success 201 {object} response.Response{data=models.Transaction} "desc"
// @Failure 400 {object} map[string]interface{} "Invalid input"
// @Failure 401 {object} map[string]interface{} "Unauthorized"
// @Router /v1/payments/fiat/crypto [post]
func (h *Handler) InitiateFiatToCryptoTransfer(c *gin.Context) {
	var input dtos.InstantFiatToCryptoTransferDto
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

	var result *response.Response
	if input.TransferType == constant.TransferTypeDeposit {
		result = h.core.InitiateFiatToCryptoTransferFromBalance(c, &input, user, getSource(c))
	}
	if input.TransferType == constant.TransferTypeBalance {
		result = h.core.InitiateFiatToCryptoTransferViaDeposit(c, &input, user, getSource(c))
	}

	c.JSON(result.Code, result)
}

// @Tags Payments
// @Summary Swap Currency
// @Description Transfers funds to an external bank account
// @Accept  json
// @Produce  json
// @Param   request   body     dtos.CurrencySwapDto   true  "data to swap between two currencies"
// @Success 201 {object} response.Response{} "desc"
// @Failure 400 {object} map[string]interface{} "Invalid input"
// @Failure 401 {object} map[string]interface{} "Unauthorized"
// @Router /v1/payments/swap-currency [post]
func (h *Handler) SwapCurrency(c *gin.Context) {
	var input dtos.CurrencySwapDto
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
	result := h.core.SwapCurrency(c, &input, user, getSource(c))
	c.JSON(result.Code, result)
}
