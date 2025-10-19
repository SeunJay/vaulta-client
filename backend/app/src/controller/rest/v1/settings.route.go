package v1

import (
	"github.com/gin-gonic/gin"

	"backend.app/src/controller/rest/v1/handlers"
)

func SettingsRoutes(server *gin.RouterGroup, handler handlers.Operations) {
	settings := server.Group("/settings", handler.AuthenticatedUserMiddleware())
	{
		settings.PATCH("/change-password", handler.ChangePassword)
		settings.POST("/initiate-2fa", handler.Initiate2FA)
		settings.POST("/complete-2fa", handler.Complete2FA)
		settings.POST("/reset-2fa/initiate", handler.Initiate2FAReset)
		settings.POST("/reset-2fa/complete", handler.Complete2FAReset)
		settings.GET("/currency", handler.GetAllCurrencySettings)
		settings.GET("/currency/:code", handler.GetSingleCurrencySetting)
		settings.POST("/api-key", handler.GenerateApiKey)
	}

}
