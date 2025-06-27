package v1

import (
	"fmt"
	"net/http"

	"backend.app/config"
	"backend.app/docs"

	"backend.app/src/controller/rest/v1/handlers"
	"github.com/Vaulta-Inc/go-internals/common/helpers"

	"github.com/gin-contrib/cors"
	"github.com/gin-gonic/gin"
	swaggerFiles "github.com/swaggo/files"
	ginSwagger "github.com/swaggo/gin-swagger"
)

type Routes struct {
	Handler handlers.Operations
	Server  *gin.Engine
}

// NewAppRouter -.
func NewAppRouter(server *gin.Engine, handler handlers.Operations, config *config.ConfigType) Routes {
	// Options
	server.Use(gin.Recovery())

	corsConfig := cors.DefaultConfig()
	corsConfig.AllowHeaders = []string{"*"}
	corsConfig.AllowAllOrigins = true
	server.Use(handler.JSONLogMiddleware(config.LogLevel, []string{"/healthz"}))
	server.Use(cors.New(corsConfig), gin.Recovery())
	server.Use(handler.RateLimiter())

	// Swagger
	if helpers.StringToBoolean(config.EnableSwagger) {
		docs.SwaggerInfo.Title = "Vaulta Business API"
		docs.SwaggerInfo.Description = "Vaulta Business Backend REST endpoints"
		docs.SwaggerInfo.Version = "1.0"
		docs.SwaggerInfo.BasePath = "/v1"
		docs.SwaggerInfo.Schemes = []string{"http", "https"}

		url := ginSwagger.URL(fmt.Sprintf("%s/swagger/doc.json", config.AppHost))
		server.GET("/swagger/*any", func(c *gin.Context) {
			if c.Param("any") == "/" || c.Param("any") == "" {
				c.Redirect(http.StatusTemporaryRedirect, "/swagger/index.html")
			} else {
				ginSwagger.WrapHandler(swaggerFiles.Handler, url)(c)
			}
		})
	}

	// K8s probe
	server.GET("/healthz", func(c *gin.Context) { c.Status(http.StatusOK) })

	// Prometheus metrics
	//handler.GET("/metrics", gin.WrapH(promhttp.Handler()))

	return Routes{Handler: handler, Server: server}
}

func (ro Routes) RegisterRoutes(server *gin.Engine, handler handlers.Operations) {
	version := server.Group("/v1")
	AuthRoutes(version, handler)
	AuditLogRoutes(version, handler)
	WebhookRoutes(version, handler)
	KYBRoutes(version, handler)
	PaymentRoutes(version, handler)
	CryptoWalletRoutes(version, handler)
	BusinessRoutes(version, handler)
	ExternalWalletRoutes(version, handler)
	TransactionRoutes(version, handler)
	AccountRoutes(version, handler)
	BeneficiaryRoutes(version, handler)
	FeeRoutes(version, handler)
	ExchangeRateRoutes(version, handler)
	BankRoutes(version, handler)
	SettingsRoutes(version, handler)
	ScriptRoutes(version, handler)
}

func CheckRoutes(r *gin.Engine) {
	r.GET("/", func(c *gin.Context) {
		c.JSON(http.StatusOK, gin.H{
			"message": "Welcome to Vaulta Business API",
		})
	})
}
