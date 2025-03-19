package v1

import (
	"backend.app/src/controller/rest/v1/handlers"
	"github.com/gin-gonic/gin"
)

func RoleRoutes(server *gin.RouterGroup, handler handlers.Operations) {
	role := server.Group("/roles", handler.AuthenticatedAdminMiddleware())
	{
		role.POST("",

			handler.CreateRole)
		role.GET("/permissions",
			handler.GetPermissions)
		role.GET("",
			handler.GetAllRoles)
		role.GET("/:id",
			handler.GetSingleRole)
		role.PATCH("/:id",
			handler.UpdateRole)
		role.DELETE("/:id",
			handler.DeleteRole)

	}

}
