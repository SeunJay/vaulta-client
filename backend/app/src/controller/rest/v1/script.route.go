package v1

import (
	"backend.app/src/controller/rest/v1/handlers"
	"github.com/gin-gonic/gin"
)

func ScriptRoutes(server *gin.RouterGroup, handler handlers.Operations) {
	script := server.Group("/scripts", handler.AuthenticatedUserMiddleware())
	{
		script.POST("/full-name", handler.SplitBiometricsAndDirectorsFullNames)
	}

}
