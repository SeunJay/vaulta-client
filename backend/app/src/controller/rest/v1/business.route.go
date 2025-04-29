package v1

import (
	"backend.app/src/controller/rest/v1/handlers"
	"github.com/gin-gonic/gin"
)

func BusinessRoutes(server *gin.RouterGroup, handler handlers.Operations) {
	business := server.Group("/business", handler.AuthenticatedUserMiddleware())
	{
		business.GET("", handler.GetBusiness)
	}

}
