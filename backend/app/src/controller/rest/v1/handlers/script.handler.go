package handlers

import (
	"github.com/gin-gonic/gin"

	"github.com/Vaulta-Inc/go-internals/models"
)

func (h *Handler) SplitBiometricsAndDirectorsFullNames(c *gin.Context) {
	admin := c.MustGet("authUser").(*models.User)
	result := h.core.FullNameSplitDirectorsAndBiometricUsers(c, admin)
	c.JSON(result.Code, result)
}
