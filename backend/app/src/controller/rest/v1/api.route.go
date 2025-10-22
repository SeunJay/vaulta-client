package v1

import (
	"github.com/gin-gonic/gin"

	"backend.app/src/controller/rest/v1/handlers"
)

func ApiRoutes(server *gin.RouterGroup, handler handlers.Operations) {
	api := server.Group("/api", handler.AuthenticatedApiMiddleware())
	{
		api.GET("/crypto-wallet",
			handler.ApiGetAllCryptoWallets)
		api.GET("/crypto-wallet/:id",
			handler.ApiGetSingleCryptoWallet)
		api.GET("/transaction/:hash",
			handler.ApiGetSingleTransaction)
		api.GET("/transaction",
			handler.ApiGetAllTransactions)
	}

}
