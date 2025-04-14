package handlers

import (
	"backend.app/src/dtos"
	"github.com/gin-gonic/gin"

	"github.com/Vaulta-Inc/go-internals/common/constants"
	"github.com/Vaulta-Inc/go-internals/common/helpers"
	"github.com/Vaulta-Inc/go-internals/models"
	"github.com/Vaulta-Inc/go-internals/response"
)

// @Tags KYB Business Information
// @Summary Submit Company Information
// @Description Submits Company Information
// @Accept  json
// @Produce  json
// @Param   id   path     string   true  "Business Id"
// @Param   request   body     dtos.CompanyInformationDto   true  "data to submit company info"
// @Success 200 {string} {object} response.Response{} "desc"
// @Failure 400 {object} map[string]interface{} "Invalid input"
// @Failure 401 {object} map[string]interface{} "Unauthorized"
// @Router /v1/kyb/submit-company-info [patch]
func (h *Handler) SubmitCompanyInformation(c *gin.Context) {
	var input dtos.CompanyInformationDto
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
	result := h.core.SubmitCompanyInformation(c, &input, admin, getSource(c))
	c.JSON(result.Code, result)
}

// @Tags KYB Business Information
// @Summary Re Submit Company Information
// @Description Re Submits Company Information
// @Accept  json
// @Produce  json
// @Param   id   path     string   true  "Business Id"
// @Param   request   body     dtos.CompanyInformationDto   true  "data to re submit company info"
// @Success 200 {string} {object} response.Response{} "desc"
// @Failure 400 {object} map[string]interface{} "Invalid input"
// @Failure 401 {object} map[string]interface{} "Unauthorized"
// @Router /v1/kyb/resubmit-company-info [patch]
func (h *Handler) ReSubmitCompanyInformation(c *gin.Context) {
	var input dtos.ReSubmitCompanyInformationDto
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
	result := h.core.ReSubmitCompanyInformation(c, &input, admin, getSource(c))
	c.JSON(result.Code, result)
}

// @Tags KYB Business Information
// @Summary Submit Transaction Profile
// @Description Submits Transaction Profile
// @Accept  json
// @Produce  json
// @Param   id   path     string   true  "Business Id"
// @Param   request   body     dtos.TransactionProfileDto   true  "data to submit transaction profile"
// @Success 200 {string} {object} response.Response{} "desc"
// @Failure 400 {object} map[string]interface{} "Invalid input"
// @Failure 401 {object} map[string]interface{} "Unauthorized"
// @Router /v1/kyb/submit-txn-profile [patch]
func (h *Handler) SubmitTransactionProfile(c *gin.Context) {
	var input dtos.TransactionProfileDto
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
	result := h.core.SubmitCompanyTransactionProfile(c, &input, admin, getSource(c))
	c.JSON(result.Code, result)
}

// @Tags KYB Business Information
// @Summary ReSubmit Transaction Profile
// @Description ReSubmits Transaction Profile
// @Accept  json
// @Produce  json
// @Param   id   path     string   true  "Business Id"
// @Param   request   body     dtos.ResubmitTransactionProfileDto   true  "data to resubmit transaction profile"
// @Success 200 {string} {object} response.Response{} "desc"
// @Failure 400 {object} map[string]interface{} "Invalid input"
// @Failure 401 {object} map[string]interface{} "Unauthorized"
// @Router /v1/kyb/resubmit-txn-profile [patch]
func (h *Handler) ReSubmitTransactionProfile(c *gin.Context) {
	var input dtos.ResubmitTransactionProfileDto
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
	result := h.core.ReSubmitTransactionProfile(c, &input, admin, getSource(c))
	c.JSON(result.Code, result)
}

// @Tags KYB Business Information
// @Summary Submit Entity Address
// @Description Submits Entity Address
// @Accept  json
// @Produce  json
// @Param   request   body     dtos.EntityAddressDto   true  "data to submit entity address"
// @Success 200 {string} {object} response.Response{} "desc"
// @Failure 400 {object} map[string]interface{} "Invalid input"
// @Failure 401 {object} map[string]interface{} "Unauthorized"
// @Router /v1/kyb/submit-entity-address [patch]
func (h *Handler) SubmitEntityAddress(c *gin.Context) {
	var input dtos.EntityAddressDto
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
	result := h.core.SubmitEntityAddress(c, &input, admin, getSource(c))
	c.JSON(result.Code, result)
}

// @Tags KYB Business Information
// @Summary ReSubmit Entity Address
// @Description ReSubmits Entity Address
// @Accept  json
// @Produce  json
// @Param   request   body     dtos.ResubmitEntityAddressDto   true  "data to resubmit entity address"
// @Success 200 {string} {object} response.Response{} "desc"
// @Failure 400 {object} map[string]interface{} "Invalid input"
// @Failure 401 {object} map[string]interface{} "Unauthorized"
// @Router /v1/kyb/resubmit-entity-address [patch]
func (h *Handler) ReSubmitEntityAddress(c *gin.Context) {
	var input dtos.ResubmitEntityAddressDto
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
	result := h.core.ReSubmitEntityAddress(c, &input, admin, getSource(c))
	c.JSON(result.Code, result)
}

// @Tags KYB Business Information
// @Summary Submit Contact Person Information
// @Description Submits Contact Person Information
// @Accept  json
// @Produce  json
// @Param   request   body     dtos.ContactPersonInformationDto   true  "data to submit contact person info"
// @Success 200 {string} {object} response.Response{} "desc"
// @Failure 400 {object} map[string]interface{} "Invalid input"
// @Failure 401 {object} map[string]interface{} "Unauthorized"
// @Router /v1/kyb/submit-contact-person-info [patch]
func (h *Handler) SubmitContactPerson(c *gin.Context) {
	var input dtos.ContactPersonInformationDto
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
	result := h.core.SubmitContactPerson(c, &input, admin, getSource(c))
	c.JSON(result.Code, result)
}

// @Tags KYB Business Information
// @Summary ReSubmit Contact Person Information
// @Description ReSubmits Contact Person Information
// @Accept  json
// @Produce  json
// @Param   request   body     dtos.ResubmitContactPersonInformationDto   true  "data to resubmit contact person info"
// @Success 200 {string} {object} response.Response{} "desc"
// @Failure 400 {object} map[string]interface{} "Invalid input"
// @Failure 401 {object} map[string]interface{} "Unauthorized"
// @Router /v1/kyb/resubmit-contact-person-info [patch]
func (h *Handler) ReSubmitContactPerson(c *gin.Context) {
	var input dtos.ResubmitContactPersonInformationDto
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
	result := h.core.ReSubmitContactInformation(c, &input, admin, getSource(c))
	c.JSON(result.Code, result)
}
