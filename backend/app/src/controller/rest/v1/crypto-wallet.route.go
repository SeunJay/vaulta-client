package v1

import (
	"backend.app/src/common/constant"
	"backend.app/src/controller/rest/v1/handlers"
	"github.com/gin-gonic/gin"
)

func CryptoWalletRoutes(server *gin.RouterGroup, handler handlers.Operations) {
	cryptoWallet := server.Group("/crypto-wallet", handler.AuthenticatedUserMiddleware())
	{
		cryptoWallet.POST("",
			handler.PermissionMiddleware([]constant.UserRole{constant.UserRoleAdmin, constant.UserRoleCompliance}),
			handler.CreateCryptoWallet)
	}
}
