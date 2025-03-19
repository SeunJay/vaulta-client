package v1

import (
	"backend.app/src/controller/rest/v1/handlers"
	"github.com/gin-gonic/gin"
)

func AuthRoutes(server *gin.RouterGroup, handler handlers.Operations) {
	auth := server.Group("/auth")
	{
		auth.POST("/invite-admin", handler.AuthenticatedAdminMiddleware(),
			handler.InviteUser)
		auth.PATCH("/accept-invite", handler.StateTokenMiddleware(), handler.AcceptInvitation)
		auth.POST("/login", handler.Login)
		auth.PATCH("/login", handler.ConfirmLoginToken)
		auth.GET("/self", handler.AuthenticatedAdminMiddleware(), handler.Me)
		auth.PUT("/logout", handler.LogoutMiddleware())

	}

}
