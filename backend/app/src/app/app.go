package app

import (
	"fmt"
	"net/http"
	"os"
	"os/signal"
	"syscall"

	"backend.app/config"
	"backend.app/database"
	"backend.app/database/postgresdb"

	"backend.app/pkg/httpserver"

	v1 "backend.app/src/controller/rest/v1"
	"backend.app/src/controller/rest/v1/handlers"
	"github.com/Vaulta-Inc/go-internals/logger"
	"github.com/gin-gonic/gin"
)

// Run creates objects via constructors.
func Run(cfg *config.ConfigType) {
	l := logger.New(cfg.LogLevel)
	var err error

	if cfg.AppEnv != "dev" {
		runMigrations(cfg, l)
	}

	// Connect to DB
	db := database.ConnectDB(cfg, l)
	defer postgresdb.CloseDB(db.BusinessDb)

	// HTTP Server
	server := gin.New()

	// TODO: Use config
	server.MaxMultipartMemory = 8 << 20
	handler := handlers.NewHandler(&db, cfg, l)
	routesWithServer := v1.NewAppRouter(server, handler, cfg)
	routesWithServer.RegisterRoutes(server, handler)

	routesWithServer.Server.GET("/", func(c *gin.Context) {
		c.JSON(http.StatusOK, gin.H{
			"message": "Welcome to Vaulta Business Application",
		})
	})

	httpServer := httpserver.New(routesWithServer.Server, cfg.Port)

	// Waiting signal
	interrupt := make(chan os.Signal, 10)
	signal.Notify(interrupt, os.Interrupt, syscall.SIGTERM)

	select {
	case s := <-interrupt:
		l.Info("app - Run - signal: %s" + s.String())
	case err = <-httpServer.Notify():
		l.Error(fmt.Errorf("app - Run - httpServer.Notify: %w", err))
	}

	// Shutdown
	err = httpServer.Shutdown()
	if err != nil {
		l.Error(fmt.Errorf("app - Run - httpServer.Shutdown: %w", err))
	}
}
