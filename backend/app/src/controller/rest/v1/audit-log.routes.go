package v1

import (
	"backend.app/src/controller/rest/v1/handlers"
	"github.com/gin-gonic/gin"
)

func AuditLogRoutes(server *gin.RouterGroup, handler handlers.Operations) {
	auditLogs := server.Group("/audit-logs", handler.AuthenticatedAdminMiddleware())
	{

		auditLogs.GET("", handler.GetAllAuditLogs)

	}

}
