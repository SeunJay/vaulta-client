package v1

import (
	"backend.app/src/common/constant"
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
		auth.POST("/invite-user", handler.AuthenticatedUserMiddleware(),
			handler.PermissionMiddleware([]constant.UserRole{constant.UserRoleAdmin}),
			handler.InviteUser)
		auth.POST("/invite-collaborator", handler.AuthenticatedUserMiddleware(),
			handler.PermissionMiddleware([]constant.UserRole{constant.UserRoleAdmin}),
			handler.InviteCollaborator)
		auth.PATCH("/accept-invite", handler.StateTokenMiddleware(), handler.AcceptInvitation)
		auth.POST("/login", handler.Login)
		auth.GET("/self", handler.AuthenticatedUserMiddleware(), handler.Me)
		auth.PUT("/logout", handler.LogoutMiddleware())
	}

}
