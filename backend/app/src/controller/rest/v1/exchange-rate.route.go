package v1

import (
	"backend.app/src/controller/rest/v1/handlers"
	"github.com/gin-gonic/gin"
)

func ExchangeRateRoutes(server *gin.RouterGroup, handler handlers.Operations) {
	exchangeRates := server.Group("/exchange-rates", handler.AuthenticatedUserMiddleware())
	{
		exchangeRates.GET("/analytics/:from_currency/:to_currency/:interval", handler.GetExchangeRatesAnalytics)
		exchangeRates.GET("/latest/:from_currency/:to_currency", handler.GetExchangeRates)
	}
}
