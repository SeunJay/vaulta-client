package v1

import (
	"backend.app/src/common/constant"
	"backend.app/src/controller/rest/v1/handlers"
	"github.com/gin-gonic/gin"
)

func TransactionRoutes(server *gin.RouterGroup, handler handlers.Operations) {
	transaction := server.Group("/transaction", handler.AuthenticatedUserMiddleware())
	{
		transaction.GET("/:id",
			handler.PermissionMiddleware([]constant.UserRole{constant.UserRoleAdmin, constant.UserRoleFinance}),
			handler.GetSingleTransaction)
		transaction.GET("",
			handler.PermissionMiddleware([]constant.UserRole{constant.UserRoleAdmin, constant.UserRoleFinance}),
			handler.GetAllTransactions)
		transaction.GET("/analytics",
			handler.PermissionMiddleware([]constant.UserRole{constant.UserRoleAdmin, constant.UserRoleFinance}),
			handler.GetTransactionsAnalytics)
		transaction.GET("/:id/receipt",
			handler.PermissionMiddleware([]constant.UserRole{constant.UserRoleAdmin, constant.UserRoleFinance}),
			handler.GetTransactionReceipt)
	}

}
