package handlers

import (
	"github.com/Vaulta-Inc/go-internals/common/constants"
	"github.com/Vaulta-Inc/go-internals/common/helpers"
	"github.com/Vaulta-Inc/go-internals/models"
	"github.com/Vaulta-Inc/go-internals/response"
	"github.com/gin-gonic/gin"
	"github.com/google/uuid"

	"backend.app/src/dtos"
)

// @Tags Beneficiary
// @Summary Create Beneficiary
// @Description Creates an Beneficiary
// @Accept  json
// @Produce  json
// @Param   request   body     dtos.CreateBeneficiaryDto   true  "data to create a beneficiary"
// @Success 201 {object} response.Response{data=models.Beneficiary} "desc"
// @Failure 400 {object} map[string]interface{} "Invalid input"
// @Failure 401 {object} map[string]interface{} "Unauthorized"
// @Router /v1/beneficiary [post]
func (h *Handler) CreateBeneficiary(c *gin.Context) {
	var input dtos.CreateBeneficiaryDto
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
	result := h.core.CreateBeneficiary(c, &input, user, getSource(c))
	c.JSON(result.Code, result)
}

// @Tags Beneficiary
// @Summary Update Beneficiary
// @Description Updates an Beneficiary
// @Accept  json
// @Produce  json
// @Param   id   path     string   true  "Beneficiary Id"
// @Param   request   body     dtos.UpdateBeneficiaryDto   true  "data to update a beneficiary"
// @Success 201 {object} response.Response{} "desc"
// @Failure 400 {object} map[string]interface{} "Invalid input"
// @Failure 401 {object} map[string]interface{} "Unauthorized"
// @Router /v1/beneficiary/{id} [patch]
func (h *Handler) UpdateBeneficiary(c *gin.Context) {
	var input dtos.UpdateBeneficiaryDto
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
	id, err := uuid.Parse(c.Param("id"))
	if err != nil {
		result := response.BadRequest(err, constants.HttpStatusInvalidInput)
		c.JSON(result.Code, result)
		return
	}
	user := c.MustGet("authUser").(*models.User)
	result := h.core.UpdateBeneficiary(c, id, &input, user, getSource(c))
	c.JSON(result.Code, result)
}

// @Tags Beneficiary
// @Summary Get Single Beneficiary
// @Description Gets a Beneficiary
// @Accept  json
// @Produce  json
// @Param   id   path     string   true  "Beneficiary Id"
// @Success 201 {object} response.Response{data=models.Beneficiary} "desc"
// @Failure 400 {object} map[string]interface{} "Invalid input"
// @Failure 401 {object} map[string]interface{} "Unauthorized"
// @Router /v1/beneficiary/{id} [get]
func (h *Handler) GetSingleBeneficiary(c *gin.Context) {
	id, err := uuid.Parse(c.Param("id"))
	if err != nil {
		result := response.BadRequest(err, constants.HttpStatusInvalidInput)
		c.JSON(result.Code, result)
		return
	}
	user := c.MustGet("authUser").(*models.User)
	result := h.core.GetSingleBeneficiary(c, id, user)
	c.JSON(result.Code, result)
}

// @Tags Beneficiary
// @Summary Get All Beneficiaries
// @Description Gets all Beneficiaries
// @Accept  json
// @Produce  json
// @Success 201 {object} response.Response{data=models.BeneficiariesResponse} "desc"
// @Failure 400 {object} map[string]interface{} "Invalid input"
// @Failure 401 {object} map[string]interface{} "Unauthorized"
// @Router /v1/beneficiary [get]
func (h *Handler) GetAllBeneficiaries(c *gin.Context) {
	query := getPagingInfo(c)
	user := c.MustGet("authUser").(*models.User)
	result := h.core.GetAllBeneficiaries(c, user, &query)
	c.JSON(result.Code, result)
}

// @Tags Beneficiary
// @Summary Delete Beneficiary
// @Description Deletes a Beneficiary
// @Accept  json
// @Produce  json
// @Param   id   path     string   true  "Beneficiary Id"
// @Success 201 {object} response.Response{} "desc"
// @Failure 400 {object} map[string]interface{} "Invalid input"
// @Failure 401 {object} map[string]interface{} "Unauthorized"
// @Router /v1/beneficiary/{id} [delete]
func (h *Handler) DeleteBeneficiary(c *gin.Context) {
	id, err := uuid.Parse(c.Param("id"))
	if err != nil {
		result := response.BadRequest(err, constants.HttpStatusInvalidInput)
		c.JSON(result.Code, result)
		return
	}
	user := c.MustGet("authUser").(*models.User)
	result := h.core.DeleteBeneficiary(c, id, user, getSource(c))
	c.JSON(result.Code, result)
}
