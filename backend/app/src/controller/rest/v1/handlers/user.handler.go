package handlers

import (
	"github.com/gin-gonic/gin"
)

// @Tags User
// @Summary Update user information
// @Description Updates user information
// @Accept  json
// @Produce  json
// @Param   request   body     models.UpdatePersonalInfoDto   true  "data to update user personal info "
// @Success 200 {object} response.Response{} "desc"
// @Failure 400 {object} map[string]interface{} "Invalid input"
// @Failure 401 {object} map[string]interface{} "Unauthorized"
// @Router /users/update-info [put]
func (h *Handler) UpdatePersonalInfo(c *gin.Context) {
	// var input models.UpdatePersonalInfoDto
	// // bind input
	// err := c.BindJSON(&input)
	// if err != nil {
	// 	response.Failure(c, http.StatusBadRequest, message.ErrInvalidInput.Error(), err.Error())
	// 	return
	// }
	// inputErrors := helpers.ValidateInput(input)
	// if inputErrors != nil {
	// 	response.Failure(c, http.StatusBadRequest, message.ErrInvalidInput.Error(), inputErrors)
	// 	return
	// }
	// user := c.MustGet("authUser").(models.User) // auth user
	// // send to core
	// err = h.core.UpdatePersonalInformation(c, &input, &user)
	// if err != nil {
	// 	response.Failure(c, http.StatusInternalServerError, "user info update not successful", err.Error())
	// 	return
	// }
	// response.Success(c, http.StatusOK, "user info update successful", nil)
}

// @Tags User
// @Summary Agreed to terms
// @Description Agreed to terms
// @Accept  json
// @Produce  json
// @Success 200 {object} response.Response{} "desc"
// @Failure 400 {object} map[string]interface{} "Invalid input"
// @Failure 401 {object} map[string]interface{} "Unauthorized"
// @Router /users/terms-agreed [put]
func (h *Handler) TermsAgreed(c *gin.Context) {

	// user := c.MustGet("authUser").(models.User) // auth user
	// // send to core
	// err := h.core.Agreement(c, user.Id)
	// if err != nil {
	// 	response.Failure(c, http.StatusInternalServerError, "user terms agreement not successful", err.Error())
	// 	return
	// }
	// response.Success(c, http.StatusOK, "user terms agreement successful", nil)
}

// @Tags User
// @Summary Add Transaction Pin
// @Description Add Transaction Pin
// @Accept  json
// @Produce  json
// @Success 200 {object} response.Response{} "desc"
// @Failure 400 {object} map[string]interface{} "Invalid input"
// @Failure 401 {object} map[string]interface{} "Unauthorized"
// @Router /users/add-pin [put]
func (h *Handler) AddPin(c *gin.Context) {
	// var input models.AddPinDto
	// // bind input
	// err := c.Bind(&input)
	// if err != nil {
	// 	response.Failure(c, http.StatusBadRequest, message.ErrInvalidInput.Error(), err.Error())
	// 	return
	// }
	// inputErrors := helpers.ValidateInput(input)
	// if inputErrors != nil {
	// 	response.Failure(c, http.StatusBadRequest, message.ErrInvalidInput.Error(), inputErrors)
	// 	return
	// }
	// user := c.MustGet("authUser").(models.User) // auth user
	// // send to core
	// err = h.core.AddPin(c, &input, &user)
	// if err != nil {
	// 	response.Failure(c, http.StatusInternalServerError, "transaction pin not successfully added", err.Error())
	// 	return
	// }
	// response.Success(c, http.StatusOK, "transaction pin successfully added", nil)
}

// @Tags User
// @Summary Add User Profile Picture
// @Schemes
// @Description Add User Profile Picture
// @Param   request   body     models.UploadImageDto   true  "data to add user profile picture"
// @Accept json
// @Produce json
// @Success 200 {object} response.Response "desc"
// @Router /users/add-profile-pix [put]
func (h *Handler) UploadUserProfilePicture(c *gin.Context) {

	// var input models.UploadImageDto
	// // bind input
	// err := c.Bind(&input)
	// if err != nil {
	// 	response.Failure(c, http.StatusBadRequest, message.ErrInvalidInput.Error(), err.Error())
	// 	return
	// }
	// inputErrors := helpers.ValidateInput(input)
	// if inputErrors != nil {
	// 	response.Failure(c, http.StatusBadRequest, message.ErrInvalidInput.Error(), inputErrors)
	// 	return
	// }
	// user := c.MustGet("authUser").(models.User) // auth user
	// // send to core
	// err = h.core.UploadUserProfilePicture(c, &input, &user)
	// if err != nil {
	// 	response.Failure(c, http.StatusInternalServerError, "user profile picture not successfully added", err.Error())
	// 	return
	// }
	// response.Success(c, http.StatusOK, "user profile picture successfully added", nil)
}
