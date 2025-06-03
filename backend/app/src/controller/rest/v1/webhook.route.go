package v1

import (
	"backend.app/src/controller/rest/v1/handlers"
	"github.com/gin-gonic/gin"
)

func WebhookRoutes(server *gin.RouterGroup, handler handlers.Operations) {
	webhook := server.Group("/webhook")
	{
		webhook.POST("/meta-map/biometrics-verification", handler.HandleMetaMapBiometricsVerification)
		webhook.POST("/meta-map/incorporation-number-verification", handler.HandleMetaMapIncNumberVerification)
		webhook.POST("/meta-map/tax-identification-verification", handler.HandleMetaMapTaxNumberVerification)
		webhook.POST("/meta-map/directors-verification", handler.HandleMetaMapDirectorVerification)
		webhook.POST("/meta-map/bvn-verification", handler.HandleMetaMapBvnVerification)
		webhook.POST("/fire-blocks/transactions", handler.HandleFireBlockTransaction)
		webhook.POST("/anchor/virtual-nuban", handler.HandleAnchorVirtualNubanWebhook)
	}
}
