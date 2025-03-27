package v1

import (
	"backend.app/src/controller/rest/v1/handlers"
	"github.com/gin-gonic/gin"
)

func WebhookRoutes(server *gin.RouterGroup, handler handlers.Operations) {
	webhook := server.Group("/webhook")
	{
		webhook.POST("/meta-map/biometrics-verification", handler.HandleMetaMapBiometricsVerification)
		webhook.POST("/meta-map/business-verification", handler.HandleMetaMapBusinessVerification)
	}

}
