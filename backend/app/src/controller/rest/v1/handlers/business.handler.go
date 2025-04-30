package handlers

import (
	"github.com/Vaulta-Inc/go-internals/models"
	"github.com/gin-gonic/gin"
)

// @Tags Business
// @Summary Gets Single Business
// @Description Gets Single Business
// @Accept  json
// @Produce  json
// @Success 200 {string} {object} response.Response{data=models.Role} "desc"
// @Failure 400 {object} map[string]interface{} "Invalid input"
// @Failure 401 {object} map[string]interface{} "Unauthorized"
// @Router /v1/business [get]
func (h *Handler) GetBusiness(c *gin.Context) {
	user := c.MustGet("authUser").(*models.User)
	result := h.core.GetBusiness(c, user)
	c.JSON(result.Code, result)
}
