package handlers

import (
	"github.com/gin-gonic/gin"
	"github.com/google/uuid"

	"backend.app/src/common/message"
	"backend.app/src/dtos"
	"github.com/Vaulta-Inc/go-internals/common/constants"
	"github.com/Vaulta-Inc/go-internals/common/helpers"
	"github.com/Vaulta-Inc/go-internals/models"
	"github.com/Vaulta-Inc/go-internals/response"
)

// @Tags Transaction
// @Summary Gets All Transactions
// @Description Gets all transactions
// @Accept  json
// @Produce  json
// @Param   request   body     models.APIPagingDto   true  "data to query for all "
// @Success 200 {string} {object} response.Response{data=models.TransactionsResponse} "desc"
// @Failure 400 {object} map[string]interface{} "Invalid input"
// @Failure 401 {object} map[string]interface{} "Unauthorized"
// @Router /v1/transaction [get]
func (h *Handler) GetAllTransactions(c *gin.Context) {
	query := getPagingInfo(c)
	user := c.MustGet("authUser").(*models.User)
	result := h.core.GetAllTransactions(c, user, &query)
	c.JSON(result.Code, result)
}

// @Tags Transaction
// @Summary Gets Single Transaction
// @Description Gets a single transaction
// @Accept  json
// @Produce  json
// @Param   id   path     string   true  "Transaction Id"
// @Success 200 {string} {object} response.Response{data=models.Transaction} "desc"
// @Failure 400 {object} map[string]interface{} "Invalid input"
// @Failure 401 {object} map[string]interface{} "Unauthorized"
// @Router /v1/transaction/{id} [get]
func (h *Handler) GetSingleTransaction(c *gin.Context) {
	id, err := uuid.Parse(c.Param("id"))
	if err != nil {
		result := response.BadRequest(err, constants.HttpStatusInvalidInput)
		c.JSON(result.Code, result)
		return
	}
	user := c.MustGet("authUser").(*models.User)
	result := h.core.GetSingleTransaction(c, id, user.BusinessId)
	c.JSON(result.Code, result)
}

// @Tags Transaction
// @Summary Gets Transaction Receipt
// @Description Gets Transaction Receipt
// @Accept  json
// @Produce  json
// @Param   id   path     string   true  "Transaction Id"
// @Success 200 {string} {object} response.Response{data=dtos.ReceiptDto} "desc"
// @Failure 400 {object} map[string]interface{} "Invalid input"
// @Failure 401 {object} map[string]interface{} "Unauthorized"
// @Router /v1/transaction/{id}/receipt [get]
func (h *Handler) GetTransactionReceipt(c *gin.Context) {
	id, err := uuid.Parse(c.Param("id"))
	if err != nil {
		result := response.BadRequest(err, constants.HttpStatusInvalidInput)
		c.JSON(result.Code, result)
		return
	}
	user := c.MustGet("authUser").(*models.User)
	result := h.core.GetTransactionReceipt(c, id, user)
	c.JSON(result.Code, result)
}

// @Tags Transaction
// @Summary Gets Transaction Analytics
// @Description Gets transaction analytics
// @Accept  json
// @Produce  json
// @Query   currency   query     string   true  "base currency"
// @Param   request   body     models.APIPagingDto   true  "data to query based on filters"
// @Success 200 {object} response.Response{data=dtos.TransactionsAnalytics} "desc"
// @Failure 400 {object} map[string]interface{} "Invalid input"
// @Failure 401 {object} map[string]interface{} "Unauthorized"
// @Router /v1/transaction/analytics [get]
func (h *Handler) GetTransactionsAnalytics(c *gin.Context) {
	var (
		input = dtos.GetTransactionsAnalyticsDto{
			Currency: constants.Currency(c.Query("currency")),
		}
		currency = constants.CurrencyNGN
	)

	if err := helpers.ValidateInput(input); err == nil && input.Currency != "" {
		currency = input.Currency
	}

	query := getPagingInfo(c)
	user := c.MustGet("authUser").(*models.User)
	result := h.core.GetTransactionsAnalytics(c, user.BusinessId, currency, &query)

	c.JSON(result.Code, result)
}

// @Tags Transaction
// @Summary Gets All Transactions
// @Description Gets all transactions
// @Accept  json
// @Produce  json
// @Param   request   body     models.APIPagingDto   true  "data to query for all "
// @Success 200 {string} {object} response.Response{data=dtos.ApiTransactionsDtoResponse} "desc"
// @Failure 400 {object} map[string]interface{} "Invalid input"
// @Failure 401 {object} map[string]interface{} "Unauthorized"
// @Router /v1/api/transaction [get]
func (h *Handler) ApiGetAllTransactions(c *gin.Context) {
	query := getPagingInfo(c)
	business := c.MustGet("authBusiness").(*models.Business)
	result := h.core.ApiGetAllTransactions(c, business.Id, &query)
	c.JSON(result.Code, result)
}

// @Tags Transaction
// @Summary Gets Single Transaction
// @Description Gets a single transaction
// @Accept  json
// @Produce  json
// @Param   id   path     string   true  "Transaction Id"
// @Success 200 {string} {object} response.Response{data=dtos.ApiTransactionDto} "desc"
// @Failure 400 {object} map[string]interface{} "Invalid input"
// @Failure 401 {object} map[string]interface{} "Unauthorized"
// @Router /v1/api/transaction/{hash} [get]
func (h *Handler) ApiGetSingleTransaction(c *gin.Context) {
	hash := c.Param("hash")
	if hash == "" {
		err := message.ErrInvalidInput
		result := response.BadRequest(err, constants.HttpStatusInvalidInput)
		c.JSON(result.Code, result)
		return
	}
	business := c.MustGet("authBusiness").(*models.Business)
	result := h.core.ApiGetSingleTransaction(c, hash, business.Id)
	c.JSON(result.Code, result)
}
