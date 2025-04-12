package handlers

import (
	"backend.app/src/dtos"
	"github.com/Vaulta-Inc/go-internals/common/constants"
	"github.com/Vaulta-Inc/go-internals/common/helpers"
	"github.com/Vaulta-Inc/go-internals/models"
	"github.com/Vaulta-Inc/go-internals/response"
	"github.com/gin-gonic/gin"
)

// @Tags KYB Documents Upload
// @Summary Upload a Document
// @Description Uploads a Document
// @Accept  json
// @Produce  json
// @Param   request   body     dtos.UploadDocumentDto   true  "data to upload a document"
// @Success 200 {string} {object} response.Response{} "desc"
// @Failure 400 {object} map[string]interface{} "Invalid input"
// @Failure 401 {object} map[string]interface{} "Unauthorized"
// @Router /v1/kyb/upload-document [patch]
func (h *Handler) UploadDocument(c *gin.Context) {
	var input dtos.UploadDocumentDto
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
	result := h.core.UploadDocument(c, &input, user, getSource(c))
	c.JSON(result.Code, result)
}

// @Tags  KYB Documents Upload
// @Summary Gets All Documents
// @Description Gets all Documents
// @Accept  json
// @Produce  json
// @Param   request   body     models.APIPagingDto   true  "data to query for all "
// @Success 200 {string} {object} response.Response{data=models.DocumentsResponse} "desc"
// @Failure 400 {object} map[string]interface{} "Invalid input"
// @Failure 401 {object} map[string]interface{} "Unauthorized"
// @Router /v1/kyb/documents  [get]
func (h *Handler) GetDocuments(c *gin.Context) {
	query := getPagingInfo(c)
	user := c.MustGet("authUser").(*models.User)
	result := h.core.GetAllUploadedDocuments(c, user, &query)
	c.JSON(result.Code, result)
}
