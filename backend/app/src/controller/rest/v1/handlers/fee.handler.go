package handlers

import (
	"backend.app/src/dtos"
	"github.com/Vaulta-Inc/go-internals/common/helpers"
	"github.com/gin-gonic/gin"

	"github.com/Vaulta-Inc/go-internals/common/constants"
	"github.com/Vaulta-Inc/go-internals/response"
)

// @Tags Transaction Fee
// @Summary Gets Transaction Fee
// @Description Gets a Transaction Fee
// @Accept  json
// @Produce  json
// @Param   request   body     dtos.GetTransactionFeeDto   true  "data to get transaction fee"
// @Success 200 {string} {object} response.Response{data= models.AmountFeeResponse} "desc"
// @Failure 400 {object} map[string]interface{} "Invalid input"
// @Failure 401 {object} map[string]interface{} "Unauthorized"
// @Router /v1/fee [get]
func (h *Handler) GetTransactionFee(c *gin.Context) {
	var input dtos.GetTransactionFeeDto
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

	result := h.core.GetTransactionFee(c, &input)
	c.JSON(result.Code, result)
}
