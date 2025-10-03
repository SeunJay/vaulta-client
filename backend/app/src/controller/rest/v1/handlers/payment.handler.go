package handlers

import (
	"github.com/gin-gonic/gin"

	"backend.app/src/dtos"
	"github.com/Vaulta-Inc/go-internals/common/constants"
	"github.com/Vaulta-Inc/go-internals/common/helpers"
	"github.com/Vaulta-Inc/go-internals/models"
	"github.com/Vaulta-Inc/go-internals/response"
)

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
	if err := c.Bind(&input); err != nil {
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
	if err := c.Bind(&input); err != nil {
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
// @Summary Instant FX Transfer
// @Description Initiates an instant fx transfer
// @Accept  json
// @Produce  json
// @Param   request   body    dtos.InstantFXDto   true  "data to initiate instant fx transfer"
// @Success 201 {object} response.Response{data=models.Transaction} "desc"
// @Failure 400 {object} map[string]interface{} "Invalid input"
// @Failure 401 {object} map[string]interface{} "Unauthorized"
// @Router /v1/payments/instant-fx [post]
func (h *Handler) InitiateInstantFXTransfer(c *gin.Context) {
	var input dtos.InstantFXDto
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
	if inputError := input.ValidateInstantFXDtoDto(); inputError != nil {
		result := response.BadRequest(inputError, constants.HttpStatusInvalidInput)
		c.JSON(result.Code, result)
		return
	}
	user := c.MustGet("authUser").(*models.User)

	result := h.core.InitiateInstantFX(c, &input, user, getSource(c))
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

// @Tags Payments
// @Summary Create Deposit
// @Description Creates a deposit for a business
// @Accept  json
// @Produce  json
// @Param   request   body     dtos.CreateDepositDto   true  "data to create a deposit"
// @Success 201 {object} response.Response{} "desc"
// @Failure 400 {object} map[string]interface{} "Invalid input"
// @Failure 401 {object} map[string]interface{} "Unauthorized"
// @Router /v1/payments/create-deposit [post]
func (h *Handler) CreateDeposit(c *gin.Context) {
	var input dtos.CreateDepositDto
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
	result := h.core.CreateDeposit(c, &input, user, getSource(c))
	c.JSON(result.Code, result)
}
