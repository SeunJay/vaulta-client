package handlers

import (
	"strconv"

	"backend.app/config"
	"backend.app/database"

	"backend.app/pkg/logger"
	"backend.app/pkg/middleware"

	"backend.app/src/core"
	"github.com/Vaulta-Inc/go-internals/models"

	"github.com/gin-gonic/gin"
)

type Handler struct {
	core   core.Operations
	log    *logger.Logger
	config *config.ConfigType
}

const API_END_POINT_STRING = "api/v1"

type Operations interface {
	// audit logs
	GetAllAuditLogs(c *gin.Context)

	// auth
	InviteUser(c *gin.Context)
	AcceptInvitation(c *gin.Context)
	Login(c *gin.Context)
	ConfirmLoginToken(c *gin.Context)
	Me(c *gin.Context)

	// role
	CreateRole(c *gin.Context)
	GetPermissions(c *gin.Context)
	GetAllRoles(c *gin.Context)
	GetSingleRole(c *gin.Context)
	UpdateRole(c *gin.Context)
	DeleteRole(c *gin.Context)

	// middlewares
	AuthenticatedAdminMiddleware() gin.HandlerFunc
	StateTokenMiddleware() gin.HandlerFunc
	JSONLogMiddleware(serName string, exclude []string) gin.HandlerFunc
	LogoutMiddleware() gin.HandlerFunc
	RateLimiter() gin.HandlerFunc

	// webhook
	HandleMetaMapBiometricsVerification(c *gin.Context)
	HandleMetaMapBusinessVerification(c *gin.Context)
	HandleMetaMapDirectorVerification(c *gin.Context)
}

func NewHandler(db *database.Database, config *config.ConfigType, log *logger.Logger) Operations {
	newMiddleware, err := middleware.NewMiddleware(db, config, log)
	if err != nil {
		log.Fatal("middleware error: %v", err)
	}

	h := Handler{
		core:   core.New(db, config, newMiddleware, log),
		config: config,
		log:    log,
	}
	op := Operations(&h)
	return op
}

func getSource(c *gin.Context) *models.AuditSource {

	return &models.AuditSource{
		IpAddress: c.ClientIP(),
		Device:    c.Request.UserAgent(),
	}
}

func getPagingInfo(c *gin.Context) models.APIPagingDto {
	var paging models.APIPagingDto

	limit, _ := strconv.Atoi(c.Query("limit"))
	page, _ := strconv.Atoi(c.Query("page"))
	paging.Filter = c.Query("filter")
	paging.Cursor = c.Query("cursor")

	paging.Limit = limit
	paging.Page = page
	return paging
}
