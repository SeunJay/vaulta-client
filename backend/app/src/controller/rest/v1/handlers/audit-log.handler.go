package handlers

import (
	"github.com/Vaulta-Inc/go-internals/models"
	"github.com/gin-gonic/gin"
)

// @Tags Audit Log
// @Summary Gets All Audit Logs
// @Description Gets All Audit Logs
// @Accept  json
// @Produce  json
// @Param   request   body     models.APIPagingDto   true  "data to query for all "
// @Success 200 {string} {object} response.Response{data=models.AuditLogsResponse} "desc"
// @Failure 400 {object} map[string]interface{} "Invalid input"
// @Failure 401 {object} map[string]interface{} "Unauthorized"
// @Router /v1/audit-logs [get]
func (h *Handler) GetAllAuditLogs(c *gin.Context) {
	query := getPagingInfo(c)
	user := c.MustGet("authUser").(*models.User)
	result := h.core.GetAuditLogs(c, user, &query)
	c.JSON(result.Code, result)
}
