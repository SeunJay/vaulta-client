package handlers

import (
	"strconv"

	"github.com/gin-gonic/gin"

	"github.com/Vaulta-Inc/go-internals/common/constants"
	"github.com/Vaulta-Inc/go-internals/common/message"
	"github.com/Vaulta-Inc/go-internals/response"
)

// @Tags Transaction Fee
// @Summary Gets Transaction Fee
// @Description Gets a Transaction Fee
// @Accept  json
// @Produce  json
// @Param   currency   path     string   true  "currency"
// @Param   type   path     string   true  "type"
// @Query   amount   query     string   true  "amount"
// @Success 200 {string} {object} response.Response{data=dtos.TransactionFeeResponseDto} "desc"
// @Failure 400 {object} map[string]interface{} "Invalid input"
// @Failure 401 {object} map[string]interface{} "Unauthorized"
// @Router /v1/fee/{currency}/{type} [get]
func (h *Handler) GetTransactionFee(c *gin.Context) {
	var err error
	currency := constants.Currency(c.Param("currency"))
	if !currency.IsValid() {
		err = message.ErrInvalidCurrency(currency.ToString())
		result := response.BadRequest(err, constants.HttpStatusInvalidInput)
		c.JSON(result.Code, result)
		return
	}
	transactionType := constants.TransactionType(c.Param("type"))
	if !transactionType.IsValid() {
		err = message.ErrInvalidTransactionType(transactionType.ToString())
		result := response.BadRequest(err, constants.HttpStatusInvalidInput)
		c.JSON(result.Code, result)
		return
	}

	var amount *float64
	amt := c.Query("amount")
	if amt != "" {
		amountFloat, err := strconv.ParseFloat(amt, 64)
		if err != nil {
			result := response.BadRequest(message.ErrInvalidAmountInput, constants.HttpStatusInvalidInput)
			c.JSON(result.Code, result)
			return
		}
		amount = &amountFloat
	}
	result := h.core.GetTransactionFee(c, currency, transactionType, amount)
	c.JSON(result.Code, result)
}
