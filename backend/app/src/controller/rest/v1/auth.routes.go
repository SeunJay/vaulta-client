package v1

import (
	"backend.app/src/controller/rest/v1/handlers"
	"github.com/gin-gonic/gin"
)

func AuthRoutes(server *gin.RouterGroup, handler handlers.Operations) {
	auth := server.Group("/auth")
	{
		auth.POST("/business-sign-up", handler.SignUpBusiness)
		auth.PATCH("/resend-confirmation-email", handler.ResendBusinessEmailConfirmation)
		auth.PATCH("/confirm-email", handler.VerifyBusinessEmail)
		auth.PATCH("/reset-password", handler.SendResetPasswordToken)
		auth.PUT("/reset-password", handler.ResetPassword)
		auth.PATCH("/change-password", handler.AuthenticatedUserMiddleware(), handler.ChangePassword)
		auth.POST("/invite-user", handler.AuthenticatedUserMiddleware(),
			handler.InviteUser)
		auth.POST("/invite-collaborator", handler.AuthenticatedUserMiddleware(),
			handler.InviteCollaborator)
		auth.PATCH("/accept-invite", handler.StateTokenMiddleware(), handler.AcceptInvitation)
		auth.POST("/login", handler.Login)
		auth.GET("/self", handler.AuthenticatedUserMiddleware(), handler.Me)
		auth.PUT("/logout", handler.LogoutMiddleware())
		auth.POST("/initiate-2fa", handler.AuthenticatedUserMiddleware(), handler.Initiate2FA)
		auth.POST("/complete-2fa", handler.AuthenticatedUserMiddleware(), handler.Complete2FA)
		auth.POST("/verify-2fa", handler.AuthenticatedUserMiddleware(), handler.Verify2FA)
	}

}
