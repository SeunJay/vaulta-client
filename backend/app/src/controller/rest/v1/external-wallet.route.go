package v1

import (
	"backend.app/src/common/constant"
	"backend.app/src/controller/rest/v1/handlers"
	"github.com/gin-gonic/gin"
)

func ExternalWalletRoutes(server *gin.RouterGroup, handler handlers.Operations) {
	externalWallet := server.Group("/external-wallet", handler.AuthenticatedUserMiddleware())
	{
		externalWallet.POST("",
			handler.PermissionMiddleware([]constant.UserRole{constant.UserRoleAdmin}),
			handler.CreateExternalWallet)
		externalWallet.GET("/:id",
			handler.PermissionMiddleware([]constant.UserRole{constant.UserRoleAdmin}),
			handler.GetSingleExternalWallet)
		externalWallet.GET("",
			handler.PermissionMiddleware([]constant.UserRole{constant.UserRoleAdmin}),
			handler.GetAllExternalWallets)
		externalWallet.PATCH("/:id/toggle",
			handler.PermissionMiddleware([]constant.UserRole{constant.UserRoleAdmin}),
			handler.ToggleExternalWalletStatus)
	}
}
