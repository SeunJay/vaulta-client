package v1

import (
	"backend.app/src/controller/rest/v1/handlers"
	"github.com/gin-gonic/gin"
)

func BankRoutes(server *gin.RouterGroup, handler handlers.Operations) {
	bank := server.Group("/banks", handler.AuthenticatedUserMiddleware())
	{
		bank.GET("", handler.GetAllBanks)
		bank.GET("/resolve/:account_number/:bank_code", handler.VerifyAccountNumber)
		bank.GET("/momo/:phone_number/:country/:provider", handler.VerifyMobileMoney)
	}

}
