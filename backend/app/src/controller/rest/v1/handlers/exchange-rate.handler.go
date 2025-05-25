package handlers

import (
	"backend.app/src/dtos"
	"github.com/Vaulta-Inc/go-internals/common/constants"
	"github.com/Vaulta-Inc/go-internals/common/helpers"
	"github.com/Vaulta-Inc/go-internals/response"
	"github.com/gin-gonic/gin"
)

// @Tags Exchange Rate
// @Summary Gets Exchange Rates Analytics
// @Description Gets Exchange Rates Analytics
// @Accept  json
// @Produce  json
// @Param   request   body     dtos.GetRatesAnalyticsDto   true  "data to get rates analytics"
// @Success 200 {string} {object} response.Response{data=[]dtos.ExchangeRatesAnalytics} "desc"
// @Failure 400 {object} map[string]interface{} "Invalid input"
// @Failure 401 {object} map[string]interface{} "Unauthorized"
// @Router /v1/exchange-rates/analytics [get]
func (h *Handler) GetExchangeRatesAnalytics(c *gin.Context) {
	var input dtos.GetRatesAnalyticsDto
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

	result := h.core.GetExchangeRatesAnalytics(c, &input)
	c.JSON(result.Code, result)
}

// @Tags Exchange Rate
// @Summary Gets Latest Exchange Rates
// @Description Gets Latest Exchange Rates
// @Accept  json
// @Produce  json
// @Param   request   body     dtos.GetRatesDto   true  "data to get latest rates"
// @Success 200 {string} {object} response.Response{data= models.SystemRate} "desc"
// @Failure 400 {object} map[string]interface{} "Invalid input"
// @Failure 401 {object} map[string]interface{} "Unauthorized"
// @Router /v1/exchange-rates/latest [get]
func (h *Handler) GetExchangeRates(c *gin.Context) {
	var input dtos.GetRatesDto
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

	result := h.core.GetLatestRate(c, &input)
	c.JSON(result.Code, result)
}
