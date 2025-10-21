package v1

import (
	"backend.app/src/controller/rest/v1/handlers"
	"github.com/gin-gonic/gin"
)

func WebhookRoutes(server *gin.RouterGroup, handler handlers.Operations) {
	webhook := server.Group("/webhook")

	// meta map webhooks
	metaMap := webhook.Group("/meta-map")
	{
		metaMap.POST("/biometrics-verification", handler.HandleMetaMapBiometricsVerification)
		metaMap.POST("/incorporation-number-verification", handler.HandleMetaMapIncNumberVerification)
		metaMap.POST("/tax-identification-verification", handler.HandleMetaMapTaxNumberVerification)
		metaMap.POST("/directors-verification", handler.HandleMetaMapDirectorVerification)
		metaMap.POST("/bvn-verification", handler.HandleMetaMapBvnVerification)
	}

	// fire blocks webhooks
	fireBlocks := webhook.Group("/fire-blocks")
	{
		fireBlocks.POST("/transactions", handler.HandleFireBlockTransaction)
	}

	// anchor webhooks
	anchor := webhook.Group("/anchor")
	{
		anchor.POST("/virtual-nuban", handler.HandleAnchorVirtualNubanWebhook)
		anchor.POST("/payments", handler.HandleAnchorPaymentsWebhook)
		anchor.POST("/nip-transfers", handler.HandleAnchorPayoutWebhook)
		anchor.POST("/customers/awaiting-documents", handler.HandleAnchorCustomerIdentificationWebhook)
		anchor.POST("/customers/documents", handler.HandleAnchorDocumentWebhook)
		anchor.POST("/customers/identification-approved", handler.HandleAnchorCustomerIdentificationWebhook)
	}

	// wema webhooks
	wema := webhook.Group("/wema")
	{
		wema.POST("/payments", handler.HandleWemaPaymentWebhook)
	}
	// globus webhooks
	globus := webhook.Group("/globus")
	{
		globus.POST("/transactions", handler.HandleGlobusPaymentsWebhook)

	}

	// Magma Send webhooks
	magmaSend := webhook.Group("/magma-send")
	{
		magmaSend.POST("/payout", handler.HandleMagmaSendPayoutWebhook)

	}
}
