package v1

import (
	"github.com/gin-gonic/gin"

	"backend.app/src/common/constant"
	"backend.app/src/controller/rest/v1/handlers"
)

func FeeRoutes(server *gin.RouterGroup, handler handlers.Operations) {
	fee := server.Group("/fee", handler.AuthenticatedUserMiddleware())
	{
		fee.GET("/:currency/:type",
			handler.PermissionMiddleware([]constant.UserRole{constant.UserRoleAdmin}),
			handler.GetTransactionFee)
	}
}
