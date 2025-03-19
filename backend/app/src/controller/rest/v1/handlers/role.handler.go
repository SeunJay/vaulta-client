package handlers

import (
	"backend.app/src/dtos"
	"github.com/gin-gonic/gin"
	"github.com/google/uuid"

	"github.com/Vaulta-Inc/go-internals/common/constants"
	"github.com/Vaulta-Inc/go-internals/common/helpers"
	"github.com/Vaulta-Inc/go-internals/models"
	"github.com/Vaulta-Inc/go-internals/response"
)

// @Tags Role
// @Summary Create Role
// @Description Creates a new role for a client
// @Accept  json
// @Produce  json
// @Param   request   body     dtos.CreateRoleDto   true  "data to create a role"
// @Success 201 {object} response.Response{data=models.Role} "desc"
// @Failure 400 {object} map[string]interface{} "Invalid input"
// @Failure 401 {object} map[string]interface{} "Unauthorized"
// @Router /v1/roles [post]
func (h *Handler) CreateRole(c *gin.Context) {
	var input dtos.CreateRoleDto
	// bind input
	if err := c.BindJSON(&input); err != nil {
		result := response.BadRequest(err, constants.HttpStatusInvalidInput)
		c.JSON(result.Code, result)
		return
	}

	if inputErrors := helpers.ValidateInput(input); inputErrors != nil {
		result := response.BadRequest(inputErrors, constants.HttpStatusInvalidInput)
		c.JSON(result.Code, result)
		return
	}
	user := c.MustGet("authUser").(*models.User)
	result := h.core.CreateRole(c, &input, user, getSource(c))
	c.JSON(result.Code, result)
}

// @Tags Role
// @Summary Get Permissions
// @Description Gets all available permissions
// @Accept  json
// @Produce  json
// @Success 200 {object} response.Response{} "desc"
// @Failure 400 {object} map[string]interface{} "Invalid input"
// @Failure 401 {object} map[string]interface{} "Unauthorized"
// @Router /v1/roles/permissions [get]
func (h *Handler) GetPermissions(c *gin.Context) {
	getSource(c)
	result := h.core.GetPermissions()
	c.JSON(result.Code, result)
}

// @Tags Role
// @Summary Gets All Roles
// @Description Gets all Roles
// @Accept  json
// @Produce  json
// @Param   request   body     models.APIPagingDto   true  "data to query for all "
// @Success 200 {string} {object} response.Response{data=models.RolesResponse} "desc"
// @Failure 400 {object} map[string]interface{} "Invalid input"
// @Failure 401 {object} map[string]interface{} "Unauthorized"
// @Router /v1/roles [get]
func (h *Handler) GetAllRoles(c *gin.Context) {
	query := getPagingInfo(c)
	result := h.core.GetRoles(c, &query)
	c.JSON(result.Code, result)
}

// @Tags Role
// @Summary Gets Single Role
// @Description Gets Single Role
// @Accept  json
// @Produce  json
// @Param   id   path     string   true  "Role Id"
// @Success 200 {string} {object} response.Response{data=models.Role} "desc"
// @Failure 400 {object} map[string]interface{} "Invalid input"
// @Failure 401 {object} map[string]interface{} "Unauthorized"
// @Router /v1/roles/{id} [get]
func (h *Handler) GetSingleRole(c *gin.Context) {
	id, err := uuid.Parse(c.Param("id"))
	if err != nil {
		result := response.BadRequest(err, constants.HttpStatusInvalidInput)
		c.JSON(result.Code, result)
		return
	}
	result := h.core.GetSingleRole(c, id)
	c.JSON(result.Code, result)
}

// @Tags Role
// @Summary Update Role
// @Description Update Role
// @Accept  json
// @Produce  json
// @Param   id   path     string   true  "Role Id"
// @Param   request   body     dtos.UpdateRoleDto   true  "data to update role"
// @Success 200 {string} {object} response.Response{} "desc"
// @Failure 400 {object} map[string]interface{} "Invalid input"
// @Failure 401 {object} map[string]interface{} "Unauthorized"
// @Router /v1/roles/{id} [patch]
func (h *Handler) UpdateRole(c *gin.Context) {
	id, err := uuid.Parse(c.Param("id"))
	if err != nil {
		result := response.BadRequest(err, constants.HttpStatusInvalidInput)
		c.JSON(result.Code, result)
		return
	}
	var input dtos.UpdateRoleDto
	// bind input
	if err := c.BindJSON(&input); err != nil {
		result := response.BadRequest(err, constants.HttpStatusInvalidInput)
		c.JSON(result.Code, result)
		return
	}

	if inputErrors := helpers.ValidateInput(input); inputErrors != nil {
		result := response.BadRequest(inputErrors, constants.HttpStatusInvalidInput)
		c.JSON(result.Code, result)
		return
	}

	admin := c.MustGet("authUser").(*models.User)
	result := h.core.UpdateRole(c, id, admin, getSource(c), &input)
	c.JSON(result.Code, result)
}

// @Tags Role
// @Summary Delete Role
// @Description Delete Role
// @Accept  json
// @Produce  json
// @Param   id   path     string   true  "Role Id"
// @Success 200 {string} {object} response.Response{} "desc"
// @Failure 400 {object} map[string]interface{} "Invalid input"
// @Failure 401 {object} map[string]interface{} "Unauthorized"
// @Router /v1/roles/{id} [delete]
func (h *Handler) DeleteRole(c *gin.Context) {
	id, err := uuid.Parse(c.Param("id"))
	if err != nil {
		result := response.BadRequest(err, constants.HttpStatusInvalidInput)
		c.JSON(result.Code, result)
		return
	}
	admin := c.MustGet("authAdmin").(*models.User)
	result := h.core.DeleteRole(c, id, admin, getSource(c))
	c.JSON(result.Code, result)
}
