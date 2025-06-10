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
		payment.POST("/crypto/wallet-to-wallet",
			handler.PermissionMiddleware([]constant.UserRole{constant.UserRoleAdmin, constant.UserRoleFinance}),
			handler.CryptoWalletToWalletTransfer)
		payment.POST("/crypto/wallet-to-external",
			handler.PermissionMiddleware([]constant.UserRole{constant.UserRoleAdmin, constant.UserRoleFinance}),
			handler.CryptoWalletToExternalWalletTransfer)
		payment.GET("/fees/crypto/wallet-to-external",
			handler.PermissionMiddleware([]constant.UserRole{constant.UserRoleAdmin, constant.UserRoleFinance}),
			handler.GetCryptoWalletToExternalWalletTransferFee)
		payment.GET("/fees/crypto/wallet-to-wallet",
			handler.PermissionMiddleware([]constant.UserRole{constant.UserRoleAdmin, constant.UserRoleFinance}),
			handler.GetCryptoWalletToWalletTransferFee)

		payment.POST("/account/single-payout",
			handler.PermissionMiddleware([]constant.UserRole{constant.UserRoleAdmin, constant.UserRoleFinance}),
			handler.SinglePayOut)

	}

}
