package v1

import (
	"backend.app/src/controller/rest/v1/handlers"
	"github.com/gin-gonic/gin"
)

func PaymentRoutes(server *gin.RouterGroup, handler handlers.Operations) {
	auditLogs := server.Group("/payments", handler.AuthenticatedUserMiddleware())
	{
		auditLogs.POST("", handler.TestDebitBalance)
	}

}
