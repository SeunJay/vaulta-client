package v1

import (
	"github.com/gin-gonic/gin"

	"backend.app/src/common/constant"
	"backend.app/src/controller/rest/v1/handlers"
)

func ApiRoutes(server *gin.RouterGroup, handler handlers.Operations) {
	api := server.Group("/api", handler.AuthenticatedApiMiddleware())
	{
		api.GET("/crypto-wallet",
			handler.PermissionMiddleware([]constant.UserRole{constant.UserRoleApiAccess}),
			handler.ApiGetAllCryptoWallets)
		api.GET("/crypto-wallet/:id",
			handler.PermissionMiddleware([]constant.UserRole{constant.UserRoleApiAccess}),
			handler.ApiGetSingleCryptoWallet)
		api.GET("/:id",
			handler.PermissionMiddleware([]constant.UserRole{constant.UserRoleApiAccess}),
			handler.ApiGetSingleTransaction)
		api.GET("",
			handler.PermissionMiddleware([]constant.UserRole{constant.UserRoleApiAccess}),
			handler.ApiGetAllTransactions)
	}

}
