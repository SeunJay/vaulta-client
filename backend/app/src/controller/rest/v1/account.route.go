package v1

import (
	"github.com/gin-gonic/gin"

	"backend.app/src/common/constant"
	"backend.app/src/controller/rest/v1/handlers"
)

func AccountRoutes(server *gin.RouterGroup, handler handlers.Operations) {
	account := server.Group("/account", handler.AuthenticatedUserMiddleware())
	{
		account.POST("",
			handler.PermissionMiddleware([]constant.UserRole{constant.UserRoleAdmin, constant.UserRoleFinance}),
			handler.CreateAccount)
		account.POST("/request",
			handler.PermissionMiddleware([]constant.UserRole{constant.UserRoleAdmin, constant.UserRoleFinance}),
			handler.CreateAccountRequest)
		account.GET("/:id",
			handler.PermissionMiddleware([]constant.UserRole{constant.UserRoleAdmin, constant.UserRoleFinance}),
			handler.GetSingleAccount)
		account.GET("",
			handler.PermissionMiddleware([]constant.UserRole{constant.UserRoleAdmin, constant.UserRoleFinance}),
			handler.GetAllAccounts)
	}
}
