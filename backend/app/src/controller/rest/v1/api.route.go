package v1

import (
	"backend.app/src/common/constant"
	"github.com/gin-gonic/gin"

	"backend.app/src/controller/rest/v1/handlers"
)

func ApiRoutes(server *gin.RouterGroup, handler handlers.Operations) {
	api := server.Group("/api", handler.AuthenticatedApiMiddleware())
	{
		api.POST("/crypto-wallet",
			handler.PermissionMiddleware([]constant.UserRole{constant.UserRoleApiAccess}),
			handler.APICreateCryptoWallet)
	}

}
