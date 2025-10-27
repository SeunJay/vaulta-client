package handlers

import (
	"strconv"

	"github.com/gin-gonic/gin"

	"backend.app/src/common/constant"
	"backend.app/src/dtos"
	"github.com/Vaulta-Inc/go-internals/common/constants"
	"github.com/Vaulta-Inc/go-internals/common/helpers"
	"github.com/Vaulta-Inc/go-internals/models"
	"github.com/Vaulta-Inc/go-internals/response"
)

// @Tags Fee
// @Summary Get Transaction Fee
// @Description Gets a Transaction Fee
// @Accept  json
// @Produce  json
// @Success 200 {string} {object} response.Response{data= models.AmountFeeResponse} "desc"
// @Failure 400 {object} map[string]interface{} "Invalid input"
// @Failure 401 {object} map[string]interface{} "Unauthorized"
// @Router /v1/fee [get]
func (h *Handler) GetTransactionFee(c *gin.Context) {
	momoProvider := c.Query("momo_provider")
	country := c.Query("country")
	paymentMethod := c.Query("payment_method")
	var input = dtos.GetTransactionFeeDto{
		Currency:        constants.Currency(c.Query("currency")),
		TransactionType: constants.TransactionType(c.Query("transaction_type")),
	}

	if momoProvider != "" {
		input.MomoProvider = constants.MomoProvider(momoProvider)
	}
	if country != "" {
		input.Country = constants.Country(country)
	}
	if paymentMethod != "" {
		input.PaymentMethod = constants.PaymentMethod(paymentMethod)
	}

	amount, err := strconv.ParseFloat(c.Query("amount"), 64)
	if err != nil {
		result := response.BadRequest(err, constants.HttpStatusInvalidInput)
		c.JSON(result.Code, result)
		return
	}
	input.Amount = amount
	if inputErrors := helpers.ValidateInput(input); inputErrors != nil {
		result := response.BadRequest(inputErrors, constants.HttpStatusInvalidInput)
		c.JSON(result.Code, result)
		return
	}

	result := h.core.GetTransactionFee(c, &input)
	c.JSON(result.Code, result)
}

// @Tags Fee
// @Summary Get Crypto Wallet Transfer Fee
// @Description Gets fees for crypto wallet transfers
// @Accept  json
// @Produce  json
// @Param   request   body     dtos.GetCryptoTransferFeeDto   true  "data to transfer between crypto wallets"
// @Success 201 {object} response.Response{data=dtos.CryptoTransactionFeeResponseDto} "desc"
// @Failure 400 {object} map[string]interface{} "Invalid input"
// @Failure 401 {object} map[string]interface{} "Unauthorized"
// @Router /v1/fee/crypto [patch]
func (h *Handler) GetCryptoTransferFee(c *gin.Context) {
	var input dtos.GetCryptoTransferFeeDto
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
	result := h.core.GetCryptoTransferFee(c, &input, user)
	c.JSON(result.Code, result)
}

// @Tags Fee
// @Summary Get Instant FX Transaction Fee
// @Description Gets an Instant FX Transaction Fee
// @Accept  json
// @Produce  json
// @Param   request   body     dtos.GetInstantFxFeeDto   true  "data to get transaction fee"
// @Success 200 {string} {object} response.Response{data= models.AmountFeeResponse} "desc"
// @Failure 400 {object} map[string]interface{} "Invalid input"
// @Failure 401 {object} map[string]interface{} "Unauthorized"
// @Router /v1/fee/instant-fx [get]
func (h *Handler) GetInstantFXTransactionFee(c *gin.Context) {
	var input = dtos.GetInstantFxFeeDto{
		FromCurrency: constants.Currency(c.Query("from_currency")),
		FromNetwork:  getNetwork(c.Query("from_network")),
		ToCurrency:   constants.Currency(c.Query("to_currency")),
		ToNetwork:    getNetwork(c.Query("to_network")),
		SourceType:   constant.SourceType(c.Query("source_type")),
	}

	amount, err := strconv.ParseFloat(c.Query("amount"), 64)
	if err != nil {
		result := response.BadRequest(err, constants.HttpStatusInvalidInput)
		c.JSON(result.Code, result)
		return
	}
	input.Amount = amount

	if inputErrors := helpers.ValidateInput(input); inputErrors != nil {
		result := response.BadRequest(inputErrors, constants.HttpStatusInvalidInput)
		c.JSON(result.Code, result)
		return
	}
	if inputErrors := input.Validate(); inputErrors != nil {
		result := response.BadRequest(inputErrors, constants.HttpStatusInvalidInput)
		c.JSON(result.Code, result)
		return
	}

	result := h.core.GetInstantFxFee(c, &input)
	c.JSON(result.Code, result)
}
