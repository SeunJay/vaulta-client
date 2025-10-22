package handlers

import (
	"backend.app/src/dtos"
	"github.com/Vaulta-Inc/go-internals/common/constants"
	"github.com/Vaulta-Inc/go-internals/common/helpers"
	"github.com/Vaulta-Inc/go-internals/response"
	"github.com/gin-gonic/gin"
)

// @Tags Bank
// @Summary Get All Nigerian Banks
// @Description Gets All Nigerian Banks
// @Accept  json
// @Produce  json
// @Success 201 {object} response.Response{data=models.Beneficiary} "desc"
// @Failure 400 {object} map[string]interface{} "Invalid input"
// @Failure 401 {object} map[string]interface{} "Unauthorized"
// @Router /v1/banks [get]
func (h *Handler) GetAllBanks(c *gin.Context) {
	country := c.Query("country")
	if country == "" {
		country = constants.CountryNG.ToString()
	}
	result := h.core.GetAllBanksByCountry(c, constants.Country(country))
	c.JSON(result.Code, result)
}

// @Tags Bank
// @Summary Gets The Resolved Account Info For A Nigerian Account
// @Description Gets The Resolved Account Info For A Nigerian Account
// @Accept  json
// @Produce  json
// @Param   account_number   path     string   true  "The account number being resolved"
// @Param   bank_code   path     string   true  "The bank code of the bank"
// @Success 200 {string} {object} response.Response{data=dtos.VerifiedAccountDto} "desc"
// @Failure 400 {object} map[string]interface{} "Invalid input"
// @Failure 401 {object} map[string]interface{} "Unauthorized"
// @Router /v1/banks/resolve/{account_number}/{bank_code} [get]
func (h *Handler) VerifyAccountNumber(c *gin.Context) {
	var input dtos.VerifyAccountNumberDto
	input.AccountNumber = c.Param("account_number")
	input.BankCode = c.Param("bank_code")

	if inputErrors := helpers.ValidateInput(input); inputErrors != nil {
		result := response.BadRequest(inputErrors, constants.HttpStatusInvalidInput)
		c.JSON(result.Code, result)
		return
	}

	result := h.core.VerifyAccountNumber(c, &input)
	c.JSON(result.Code, result)
}

// @Tags Bank
// @Summary Gets The Resolved Mobile Money Info
// @Description Gets The Resolved Mobile Money Info
// @Accept  json
// @Produce  json
// @Param   phone_number   path     string   true  "The phone number being resolved"
// @Param   country   path     string   true  "The country being resolved"
// @Param   provider   path     string   true  "The country being resolved"
// @Success 200 {string} {object} response.Response{data=dtos.VerifiedAccountDto} "desc"
// @Failure 400 {object} map[string]interface{} "Invalid input"
// @Failure 401 {object} map[string]interface{} "Unauthorized"
// @Router /v1/banks/momo/{phone_number}/{country}/{provider} [get]
func (h *Handler) VerifyMobileMoney(c *gin.Context) {
	var input dtos.VerifyMobileMoneyDto
	input.PhoneNumber = c.Param("phone_number")
	input.CountryCode = constants.Country(c.Param("country"))
	input.MomoProvider = constants.MomoProvider(c.Param("provider"))

	if inputErrors := helpers.ValidateInput(input); inputErrors != nil {
		result := response.BadRequest(inputErrors, constants.HttpStatusInvalidInput)
		c.JSON(result.Code, result)
		return
	}

	result := h.core.VerifyMobileMoneyNumber(c, &input)
	c.JSON(result.Code, result)
}
