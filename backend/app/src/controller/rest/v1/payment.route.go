package v1

import (
	"backend.app/src/common/constant"
	"backend.app/src/controller/rest/v1/handlers"
	"github.com/gin-gonic/gin"
)

func PaymentRoutes(server *gin.RouterGroup, handler handlers.Operations) {
	payment := server.Group("/payments", handler.AuthenticatedUserMiddleware())
	{
		payment.POST("", handler.TestDebitBalance)
		payment.POST("/crypto-transfer",
			handler.PermissionMiddleware([]constant.UserRole{constant.UserRoleAdmin}),
			handler.TransferCryptoFunds)
	}

}
