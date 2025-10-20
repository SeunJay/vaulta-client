package v1

import (
	"backend.app/src/common/constant"
	"github.com/gin-gonic/gin"

	"backend.app/src/controller/rest/v1/handlers"
)

func ApiRoutes(server *gin.RouterGroup, handler handlers.Operations) {
	api := server.Group("/api", handler.AuthenticatedApiMiddleware())
	{
		api.GET("/crypto-wallet",
			handler.PermissionMiddleware([]constant.UserRole{constant.UserRoleApiAccess}),
			handler.APIGetAllCryptoWallets)
		api.GET("/crypto-wallet/:id",
			handler.PermissionMiddleware([]constant.UserRole{constant.UserRoleApiAccess}),
			handler.APIGetSingleCryptoWallet)
	}

}
