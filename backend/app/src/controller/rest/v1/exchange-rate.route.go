package v1

import (
	"backend.app/src/controller/rest/v1/handlers"
	"github.com/gin-gonic/gin"
)

func ExchangeRateRoutes(server *gin.RouterGroup, handler handlers.Operations) {
	exchangeRates := server.Group("/exchange-rates", handler.AuthenticatedUserMiddleware())
	{
		exchangeRates.GET("/analytics", handler.GetExchangeRatesAnalytics)
		exchangeRates.GET("/latest", handler.GetExchangeRates)
	}

}
