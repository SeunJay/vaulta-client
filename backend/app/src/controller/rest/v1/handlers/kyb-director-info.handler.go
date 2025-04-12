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

// @Tags KYB Director Information
// @Summary Submit Director Information
// @Description Submits Director Information
// @Accept  json
// @Produce  json
// @Param   request   body     dtos.AddDirectorDto   true  "data to submit director info"
// @Success 200 {string} {object} response.Response{} "desc"
// @Failure 400 {object} map[string]interface{} "Invalid input"
// @Failure 401 {object} map[string]interface{} "Unauthorized"
// @Router /v1/kyb/submit-director-info [patch]
func (h *Handler) SubmitDirectorInformation(c *gin.Context) {
	var input dtos.AddDirectorDto
	// bind input
	if err := c.Bind(&input); err != nil {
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
	result := h.core.SubmitDirectorInfo(c, &input, user, getSource(c))
	c.JSON(result.Code, result)
}

// @Tags KYB Director Information
// @Summary Re Submit Director Information
// @Description Re Submits Director Information
// @Accept  json
// @Produce  json
// @Param   director_id   path     string   true  "Director Id"
// @Param   request   body     dtos.ReSubmitDirectorDto   true  "data to re re-submit director info"
// @Success 200 {string} {object} response.Response{} "desc"
// @Failure 400 {object} map[string]interface{} "Invalid input"
// @Failure 401 {object} map[string]interface{} "Unauthorized"
// @Router /v1/kyb/resubmit-director-info/{director_id} [patch]
func (h *Handler) ReSubmitDirectorInformation(c *gin.Context) {
	directorId, err := uuid.Parse(c.Param("director_id"))
	if err != nil {
		result := response.BadRequest(err, constants.HttpStatusInvalidInput)
		c.JSON(result.Code, result)
		return
	}
	var input dtos.ReSubmitDirectorDto
	// bind input
	if err := c.Bind(&input); err != nil {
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
	result := h.core.ResubmitDirectorInfo(c, directorId, &input, user, getSource(c))
	c.JSON(result.Code, result)
}

// @Tags  KYB Director Information
// @Summary Gets All Directors
// @Description Gets all Directors
// @Accept  json
// @Produce  json
// @Param   request   body     models.APIPagingDto   true  "data to query for all "
// @Success 200 {string} {object} response.Response{data=models.DirectorsResponse} "desc"
// @Failure 400 {object} map[string]interface{} "Invalid input"
// @Failure 401 {object} map[string]interface{} "Unauthorized"
// @Router /v1/kyb/director-info  [get]
func (h *Handler) GetDirectors(c *gin.Context) {
	query := getPagingInfo(c)
	user := c.MustGet("authUser").(*models.User)
	result := h.core.GetAllDirectors(c, user, &query)
	c.JSON(result.Code, result)
}

// @Tags  KYB Director Information
// @Summary Gets Single Director
// @Description Gets Single Director
// @Accept  json
// @Produce  json
// @Param   director_id   path     string   true  "Director Id"
// @Success 200 {string} {object} response.Response{data=models.Role} "desc"
// @Failure 400 {object} map[string]interface{} "Invalid input"
// @Failure 401 {object} map[string]interface{} "Unauthorized"
// @Router /v1/kyb/director-info/{director_id}  [get]
func (h *Handler) GetSingleDirector(c *gin.Context) {
	directorId, err := uuid.Parse(c.Param("director_id"))
	if err != nil {
		result := response.BadRequest(err, constants.HttpStatusInvalidInput)
		c.JSON(result.Code, result)
		return
	}
	user := c.MustGet("authUser").(*models.User)
	result := h.core.GetSingleDirector(c, user, directorId)
	c.JSON(result.Code, result)
}

// @Tags KYB Director Information
// @Summary Delete Director
// @Description Deletes an existing director
// @Accept  json
// @Produce  json
// @Param   director_id   path     string   true  "The Director Id"
// @Success 200 {string} {object} response.Response{} "desc"
// @Failure 400 {object} map[string]interface{} "Invalid input"
// @Failure 401 {object} map[string]interface{} "Unauthorized"
// @Router /v1/kyb/director-info/{director_id} [delete]
func (h *Handler) DeleteDirectorInfo(c *gin.Context) {

	directorId, err := uuid.Parse(c.Param("director_id"))
	if err != nil {
		result := response.BadRequest(err, constants.HttpStatusInvalidInput)
		c.JSON(result.Code, result)
		return
	}
	user := c.MustGet("authUser").(*models.User)
	result := h.core.DeleteDirectorInfo(c, directorId, user, getSource(c))
	c.JSON(result.Code, result)
}

/**** ENTITY WITH MORE THAN 25% SHARES ***/

// @Tags KYB Director Information
// @Summary Submit Entity With Shares
// @Description Submits Entity With Shares
// @Accept  json
// @Produce  json
// @Param   request   body     models.CreateEntityWithSharesDto   true  "data to submit entity with shares"
// @Success 200 {string} {object} response.Response{} "desc"
// @Failure 400 {object} map[string]interface{} "Invalid input"
// @Failure 401 {object} map[string]interface{} "Unauthorized"
// @Router /v1/kyb/submit-entity-with-shares [patch]
func (h *Handler) SubmitEntityWithShares(c *gin.Context) {
	var input models.CreateEntityWithSharesDto
	// bind input
	if err := c.Bind(&input); err != nil {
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
	result := h.core.SubmitEntityWithShares(c, &input, user, getSource(c))
	c.JSON(result.Code, result)
}

// @Tags KYB Director Information
// @Summary Resubmit Entity With Shares
// @Description Resubmits Entity With Shares
// @Accept  json
// @Produce  json
// @Param   entity_id   path     string   true  "The entity with shares' Id"
// @Param   request   body     models.ReSubmitEntityWithSharesDto   true  "data to resubmit entity with shares"
// @Success 200 {string} {object} response.Response{} "desc"
// @Failure 400 {object} map[string]interface{} "Invalid input"
// @Failure 401 {object} map[string]interface{} "Unauthorized"
// @Router /v1/kyb/resubmit-entity-with-shares/{entity_id} [patch]
func (h *Handler) ReSubmitEntityWithShares(c *gin.Context) {
	entityId, err := uuid.Parse(c.Param("entity_id"))
	if err != nil {
		result := response.BadRequest(err, constants.HttpStatusInvalidInput)
		c.JSON(result.Code, result)
		return
	}

	var input models.ReSubmitEntityWithSharesDto
	// bind input
	if err := c.Bind(&input); err != nil {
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
	result := h.core.ResubmitEntityWithShares(c, entityId, &input, user, getSource(c))
	c.JSON(result.Code, result)
}

// @Tags KYB Director Information
// @Summary Delete Entities With Shares
// @Description Deletes an existing Entity With Shares
// @Accept  json
// @Produce  json
// @Param   entity_id   path     string   true  "The Entity Id"
// @Success 200 {string} {object} response.Response{} "desc"
// @Failure 400 {object} map[string]interface{} "Invalid input"
// @Failure 401 {object} map[string]interface{} "Unauthorized"
// @Router /v1/kyb/entities-with-shares/{entity_id} [delete]
func (h *Handler) DeleteEntityWithShares(c *gin.Context) {
	entityId, err := uuid.Parse(c.Param("entity_id"))
	if err != nil {
		result := response.BadRequest(err, constants.HttpStatusInvalidInput)
		c.JSON(result.Code, result)
		return
	}
	user := c.MustGet("authUser").(*models.User)
	result := h.core.DeleteEntityWithShares(c, entityId, user, getSource(c))
	c.JSON(result.Code, result)
}

// @Tags  KYB Director Information
// @Summary Gets All Entities With Shares
// @Description All Entities With Shares
// @Accept  json
// @Produce  json
// @Param   request   body     models.APIPagingDto   true  "data to query for all "
// @Success 200 {string} {object} response.Response{} "desc"
// @Failure 400 {object} map[string]interface{} "Invalid input"
// @Failure 401 {object} map[string]interface{} "Unauthorized"
// @Router /v1/kyb/entity-with-shares  [get]
func (h *Handler) GetAllEntitiesWithShares(c *gin.Context) {
	query := getPagingInfo(c)
	user := c.MustGet("authUser").(*models.User)
	result := h.core.GetAllEntities(c, user, &query)
	c.JSON(result.Code, result)
}

// @Tags  KYB Director Information
// @Summary Gets Single Shares With Entities
// @Description Gets Single Shares With Entities
// @Accept  json
// @Produce  json
// @Param   entity_id   path     string   true  "Entity Id"
// @Success 200 {string} {object} response.Response{} "desc"
// @Failure 400 {object} map[string]interface{} "Invalid input"
// @Failure 401 {object} map[string]interface{} "Unauthorized"
// @Router /v1/kyb/entity-with-shares/entity_id  [get]
func (h *Handler) GetSingleEntityWithShares(c *gin.Context) {
	entyityId, err := uuid.Parse(c.Param("entity_id"))
	if err != nil {
		result := response.BadRequest(err, constants.HttpStatusInvalidInput)
		c.JSON(result.Code, result)
		return
	}
	user := c.MustGet("authUser").(*models.User)
	result := h.core.GetSingleEntity(c, entyityId, user)
	c.JSON(result.Code, result)
}

/*Biometrics Info*/

// @Tags  KYB Director Information
// @Summary Send Biometrics Verification
// @Description Sends Biometrics Info token
// @Accept  json
// @Produce  json
// @Param   request   body     dtos.SendBiometricVerificationDto   true  "data send the biometrics verification link"
// @Success 200 {string} {object} response.Response{} "desc"
// @Failure 400 {object} map[string]interface{} "Invalid input"
// @Failure 401 {object} map[string]interface{} "Unauthorized"
// @Router /v1/kyb/biometrics-verification [patch]
func (h *Handler) SendBiometricVerification(c *gin.Context) {
	var input dtos.SendBiometricVerificationDto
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
	result := h.core.SendBiometricVerification(c, user, &input, getSource(c))
	c.JSON(result.Code, result)
}

// @Tags  KYB Director Information
// @Summary ReSend Biometrics Info token
// @Description Sends Biometrics Info token
// @Accept  json
// @Produce  json
// @Param   request   body     dtos.ResendBiometricVerificationDto   true  "data send the biometrics verification link"
// @Success 200 {string} {object} response.Response{} "desc"
// @Failure 400 {object} map[string]interface{} "Invalid input"
// @Failure 401 {object} map[string]interface{} "Unauthorized"
// @Router /v1/kyb/resend-biometrics-verification [patch]
func (h *Handler) ReSendBiometricVerification(c *gin.Context) {
	var input dtos.ResendBiometricVerificationDto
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
	result := h.core.ReSendBiometricVerification(c, user, &input, getSource(c))
	c.JSON(result.Code, result)
}

// @Tags  KYB Director Information
// @Summary Get Biometric Info
// @Description Gets Biometric Info
// @Accept  json
// @Produce  json
// @Success 200 {string} {object} response.Response{} "desc"
// @Failure 400 {object} map[string]interface{} "Invalid input"
// @Failure 401 {object} map[string]interface{} "Unauthorized"
// @Router /v1/kyb/biometrics-info  [get]
func (h *Handler) GetBiometricInfo(c *gin.Context) {
	user := c.MustGet("authUser").(*models.User)
	result := h.core.GetBioMetricVerification(c, user)
	c.JSON(result.Code, result)
}
