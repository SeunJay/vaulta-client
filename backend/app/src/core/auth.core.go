package core

import (
	"context"
	"fmt"
	"strings"
	"time"

	"backend.app/src/common/constant"
	"backend.app/src/common/message"
	"backend.app/src/dtos"
	"github.com/Vaulta-Inc/go-internals/common/constants"
	"github.com/Vaulta-Inc/go-internals/common/helpers"
	"github.com/Vaulta-Inc/go-internals/models"
	"github.com/Vaulta-Inc/go-internals/response"
)

const twoFAIssuer = "Vaulta Inc" // TODO: change to name of business app
// SignUpBusiness signs up a new business
func (c *Core) SignUpBusiness(ctx context.Context, data *dtos.SignUpBusinessDto) *response.Response {
	// check if business with email already exists
	businessWithEmail, err := c.repo.GetBusiness(ctx, helpers.Map{"email": data.Email})
	if err != nil && err != message.ErrBusinessNotFound {
		return response.ServerError(err)
	}
	if businessWithEmail != nil {
		if !businessWithEmail.KYB.EmailConfirmed {
			return response.BadRequest(message.ErrBusinessEmailAlreadyExists, constants.HttpStatusBusinessEmailExists)
		}

		if businessWithEmail.KYB.EmailConfirmed {
			return response.BadRequest(message.ErrBusinessEmailAlreadyConfirmed, constants.HttpStatusBusinessEmailConfirmed)
		}

	}
	businessWithName, err := c.repo.GetBusiness(ctx, helpers.Map{"slug": helpers.ToSlug(data.BusinessName)})
	if err != nil && err != message.ErrBusinessNotFound {
		return response.ServerError(err)
	}

	if businessWithName != nil {
		return response.BadRequest(message.ErrBusinessNameAlreadyExists, constants.HttpStatusBusinessWithNameExists)
	}

	// create new business
	newBusiness := &models.Business{
		CompanyName:            data.BusinessName,
		Slug:                   helpers.ToSlug(data.BusinessName),
		Website:                data.Website,
		Email:                  data.Email,
		CountryOfIncorporation: data.Country,
		Status:                 string(constant.BusinessStatusPendingConfirmation),
		BusinessType:           data.BusinessType.ToString(),
		PhoneNumber:            data.PhoneNumber,
	}
	if data.Description != nil {
		newBusiness.Description = *data.Description
	}

	business, err := c.repo.CreateBusiness(ctx, newBusiness)
	if err != nil {
		return response.ServerError(err)
	}

	// create business admin user
	newUser := &models.User{
		BusinessId: business.Id,
		FirstName:  data.FirstName,
		LastName:   data.LastName,
		Status:     string(constant.UserStatusPendingConfirmation),
		Email:      data.Email,
		Role:       string(constant.UserRoleAdmin),
	}
	user, err := c.repo.CreateUser(ctx, newUser)
	if err != nil {
		return response.ServerError(err)
	}
	// send token to user email
	if err = c.sendEmailConfirmationNotification(ctx, user, business); err != nil {
		return response.ServerError(err)
	}

	return response.Success(constant.SuccessfullySentConfirmationEmail, nil)
}

// sendEmailConfirmationNotification sends email confirmation notification to business user
func (c *Core) sendEmailConfirmationNotification(ctx context.Context, user *models.User, business *models.Business) error {
	key := fmt.Sprintf("%s:%s:%s", constant.RedisKeyConfirmEmail, user.Email, business.Id.String())
	duration := helpers.GetDurationFromTimeString(string(constants.TokenTtlState))
	token := c.TokenService.SetToken(ctx, key, &duration)

	content := helpers.Map{
		"firstName":    user.FirstName,
		"email":        user.Email,
		"token":        token,
		"businessName": business.CompanyName,
		"subject":      "Email Confirmation",
	}
	emailUser := &models.NotificationUser{
		Email: user.Email,
	}
	return c.SendNotification(ctx, emailUser, constant.NotificationTemplateConfirmEmail, content)
}

// ResendBusinessEmailConfirmation re-sends business email verification notification
func (c *Core) ResendBusinessEmailConfirmation(ctx context.Context, data *dtos.EmailDto) *response.Response {
	// check if business with email already exists
	business, err := c.repo.GetBusiness(ctx, helpers.Map{"email": data.Email})
	if err != nil {
		return response.ServerError(err)
	}

	if business.KYB.EmailConfirmed {
		return response.BadRequest(message.ErrBusinessEmailAlreadyConfirmed, constants.HttpStatusBusinessEmailConfirmed)
	}

	user, err := c.repo.GetSingleUser(ctx, helpers.Map{"email": data.Email, "business_id": business.Id})
	if err != nil {
		return response.ServerError(err)
	}

	// send token to user email
	if err = c.sendEmailConfirmationNotification(ctx, user, business); err != nil {
		return response.ServerError(err)
	}

	return response.Success(constant.SuccessfullySentConfirmationEmail, nil)
}

// VerifyBusinessEmail verify business email
func (c *Core) VerifyBusinessEmail(ctx context.Context, data *dtos.EmailTokenDto) *response.Response {
	// check if business with email already exists
	business, err := c.repo.GetBusiness(ctx, helpers.Map{"email": data.Email})
	if err != nil {
		return response.ServerError(err)
	}

	if business.KYB.EmailConfirmed {
		return response.BadRequest(message.ErrBusinessEmailAlreadyConfirmed, constants.HttpStatusBusinessEmailConfirmed)
	}

	user, err := c.repo.GetSingleUser(ctx, helpers.Map{"email": data.Email, "business_id": business.Id})
	if err != nil {
		return response.ServerError(err)
	}

	// confirm token
	if !c.approvalTokenIsCorrect(ctx, string(constant.RedisKeyConfirmEmail), data.Email, business.Id.String(), data.Token) {
		return response.BadRequest(message.ErrInvalidToken, constants.HttpStatusInvalidToken)
	}

	// confirm business email
	var updateBusiness models.Business
	updateBusiness.Status = constant.BusinessStatusNew.ToString()
	updateBusiness.KYB = models.BusinessKYB{
		EmailConfirmed: true,
	}
	updateBusiness.RegistrationLevel = 1
	if err = c.repo.UpdateBusinessByID(ctx, business.Id, &updateBusiness); err != nil {
		return response.ServerError(err)
	}

	// activate user
	var updateUser models.User
	password := strings.ToLower(helpers.GenerateUniqueReferenceId(8))
	passwordHash := helpers.Hash(password)
	updateUser.Status = constant.UserStatusActive.ToString()
	updateUser.PasswordHash = &passwordHash

	if err = c.repo.UpdateUserByID(ctx, user.Id, &updateUser); err != nil {
		return response.ServerError(err)
	}

	// send notification
	if err = c.sendEmailConfirmedNotification(ctx, user, business, password); err != nil {
		return response.ServerError(err)
	}
	return response.Success(constant.SuccessfullyConfirmedEmail, nil)
}

func (c *Core) sendEmailConfirmedNotification(ctx context.Context, user *models.User, business *models.Business, password string) error {
	content := helpers.Map{
		"firstName":    user.FirstName,
		"email":        user.Email,
		"password":     password,
		"businessName": business.CompanyName,
		"subject":      "Business Email Confirmed",
		"baseUrl":      c.Config.WebAppDomain,
	}
	emailUser := &models.NotificationUser{
		Email: business.Email,
	}
	return c.SendNotification(ctx, emailUser, constant.NotificationTemplateEmailConfirmed, content)
}

func (c *Core) approvalTokenIsCorrect(ctx context.Context, tokenType, identifier, businessId, token string) bool {
	key := fmt.Sprintf("%s:%s:%s", tokenType, identifier, businessId)
	return c.TokenService.ValidateToken(ctx, key, token)
}

// SendResetPasswordToken sends a token to reset a user password
func (c *Core) SendResetPasswordToken(ctx context.Context, email string) *response.Response {
	user, err := c.repo.GetUserByEmail(ctx, email)
	if err != nil {
		return response.ServerError(err)
	}
	if user.Status != constant.UserStatusActive.ToString() {
		return response.BadRequest(err, constants.HttpStatusInactiveUser)
	}

	key := fmt.Sprintf("%s:%s", constant.RedisKeyPasswordResetToken, user.Email)
	duration := helpers.GetDurationFromTimeString(string(constants.TokenTtlAuth))
	token := c.TokenService.SetToken(ctx, key, &duration)
	content := map[string]interface{}{
		"token":     token,
		"firstName": user.FirstName,
		"email":     user.Email,
		"subject":   "Password Reset Email",
	}

	emailUser := &models.NotificationUser{
		Email: user.Email,
	}
	if err = c.SendNotification(ctx, emailUser, constant.NotificationTemplatePasswordReset, content); err != nil {
		return response.ServerError(err)
	}
	return response.Success(constant.TokenSuccessfullySent, nil)
}

// ResetPassword completes the password reset process with a valid token
func (c *Core) ResetPassword(ctx context.Context, data *dtos.ResetPasswordDto) *response.Response {
	user, err := c.repo.GetUserByEmail(ctx, data.Email)
	if err != nil {
		return response.ServerError(err)
	}
	key := fmt.Sprintf("%s:%s", constant.RedisKeyPasswordResetToken, user.Email)
	valid := c.TokenService.ValidateToken(ctx, key, data.Token)
	if !valid {
		return response.BadRequest(message.ErrInvalidToken, constants.HttpStatusInvalidToken)
	}
	passwordHash := helpers.Hash(data.Password)
	updateUser := &models.User{PasswordHash: &passwordHash}
	if !user.PasswordChanged {
		updateUser.PasswordChanged = true
	}
	if err = c.repo.UpdateUserByID(ctx, user.Id, updateUser); err != nil {
		return response.ServerError(err)
	}

	if err = c.sendPasswordResetSuccessfulNotification(ctx, user); err != nil {
		return response.ServerError(err)
	}

	return response.Success(constant.PasswordResetSuccessful, nil)
}

func (c *Core) sendPasswordResetSuccessfulNotification(ctx context.Context, user *models.User) error {
	content := helpers.Map{
		"firstName": user.FirstName,
		"email":     user.Email,
		"subject":   "Password Reset Successful",
	}
	emailUser := &models.NotificationUser{
		Email: user.Email,
	}
	return c.SendNotification(ctx, emailUser, constant.NotificationTemplatePasswordResetSuccessful, content)
}

// ChangePassword changes a user's password password
func (c *Core) ChangePassword(ctx context.Context, data *dtos.ChangePasswordDto, user *models.User) *response.Response {
	// validate old password
	if isValid := helpers.CompareHash(*user.PasswordHash, data.OldPassword); !isValid {
		return response.BadRequest(message.ErrIncorrectPassword)
	}
	passwordHash := helpers.Hash(data.NewPassword)
	update := &models.User{
		PasswordHash: &passwordHash,
	}
	if !user.PasswordChanged {
		update.PasswordChanged = true
	}
	// update user with new
	if err := c.repo.UpdateUserByID(ctx, user.Id, update); err != nil {
		return response.ServerError(err)
	}
	return response.Success(constant.PasswordChangedSuccessfully, nil)
}

// Login logs a registered user in
func (c *Core) Login(ctx context.Context, data dtos.SignInDto, source *models.AuditSource) *response.Response {
	user, err := c.repo.GetSingleUser(ctx, helpers.Map{"email": data.Email})
	if err != nil && err != message.ErrAdminNotFound {
		return response.ServerError(err)
	}
	// validate password
	if user == nil {
		return response.BadRequest(message.ErrIncorrectLogin)
	}

	if user.Status != string(constants.UserStatusActive) {
		return response.BadRequest(message.ErrInactiveUser, constants.HttpStatusInactiveUser)
	}

	// validate password
	if !helpers.CompareHash(*user.PasswordHash, data.Password) {
		return response.BadRequest(message.ErrIncorrectLogin)
	}

	// generate tokens
	result, err := c.generateTokens(ctx, user)
	if err != nil {
		return response.ServerError(err)
	}
	return response.Success(constants.LoginSuccessful, result)
}

// InviteCollaborator invites a collaborator to continue with onboarding
func (c *Core) InviteCollaborator(ctx context.Context, user *models.User, data *dtos.EmailDto, source *models.AuditSource) *response.Response {
	invitationData := &dtos.InviteUserDto{
		Email:    data.Email,
		RoleSlug: constant.UserRoleCompliance,
	}

	return c.InviteUser(ctx, user, invitationData, source)
}

// InviteUser sends an invitation link to the new user to be onboarded
func (c *Core) InviteUser(ctx context.Context, user *models.User, data *dtos.InviteUserDto, source *models.AuditSource) *response.Response {
	// check if user exists
	existingUser, err := c.repo.GetSingleUser(ctx, helpers.Map{"email": data.Email})
	if err != nil && err != message.ErrUserNotFound {
		return response.ServerError(err)
	}
	if existingUser == nil {
		// create admin with the role assigned
		newUserObj := &models.User{
			Email:      data.Email,
			BusinessId: user.BusinessId,
			Role:       string(data.RoleSlug),
			Status:     string(constant.UserStatusPendingConfirmation),
		}
		newUser, err := c.repo.CreateUser(ctx, newUserObj)
		if err != nil {
			return response.ServerError(err)
		}
		// create state token and send email to amin
		err = c.sendInviteAdminNotification(ctx, newUser, user)
		if err != nil {
			return response.ServerError(err)
		}
		if err = c.logUserInvited(ctx, newUser, data, user, newUser.Id, source); err != nil {
			return response.ServerError(err)
		}
	} else {
		if existingUser.Status != string(constants.UserStatusPendingConfirmation) {
			return response.BadRequest(message.ErrAlreadyActivated)
		}

		// create state token and send email to admin
		err = c.sendInviteAdminNotification(ctx, existingUser, user)
		if err != nil {
			return response.ServerError(err)
		}
		if err = c.logUserInvited(ctx, existingUser, data, user, existingUser.Id, source); err != nil {
			return response.ServerError(err)
		}

	}
	return response.Success(constant.SuccessfullySentInvitation, nil)
}

func (c *Core) sendInviteAdminNotification(ctx context.Context, user, Inviter *models.User) error {
	business, err := c.repo.GetBusiness(ctx, helpers.Map{"id": user.BusinessId})
	if err != nil {
		return err
	}

	duration := helpers.GetDurationFromTimeString(string(constants.TokenTtlState))
	stateToken := c.TokenService.SetStateToken(ctx, user.Id.String(), &duration, false)

	content := helpers.Map{
		"stateToken":   fmt.Sprintf("%s/auth/invite?stateToken=%s", c.Config.WebAppDomain, stateToken),
		"firstName":    helpers.ToTitleCase(user.Email),
		"email":        user.Email,
		"businessName": business.CompanyName,
		"invitedBy":    fmt.Sprintf("%s %s", Inviter.FirstName, Inviter.LastName),
		"subject":      "Invitation Email",
	}
	emailUser := &models.NotificationUser{
		Email: user.Email,
	}
	return c.SendNotification(ctx, emailUser, constant.NotificationTemplateUserInvitation, content)
}

func (c *Core) AcceptInvite(ctx context.Context, user *models.User, data *dtos.AcceptInviteDto, source *models.AuditSource) *response.Response {
	// update user
	pass := helpers.Hash(data.Password)
	update := models.User{
		FirstName:    data.FirstName,
		LastName:     data.LastName,
		PasswordHash: &pass,
		Status:       string(constants.UserStatusActive),
	}

	err := c.repo.UpdateUserByID(ctx, user.Id, &update)
	if err != nil {
		return response.ServerError(err)
	}

	if err = c.sendInvitationAcceptedNotification(ctx, user); err != nil {
		return response.ServerError(err)
	}
	// add to audit log
	c.logUserInvitationAccepted(ctx, user, user.Id, source)
	return response.Success(constants.SuccessfullyAcceptedInvitation, nil)
}

func (c *Core) sendInvitationAcceptedNotification(ctx context.Context, user *models.User) error {
	business, err := c.repo.GetBusiness(ctx, helpers.Map{"id": user.BusinessId})
	if err != nil {
		return err
	}

	content := map[string]any{
		"firstName":    user.FirstName,
		"email":        user.Email,
		"businessName": business.CompanyName,
		"subject":      "Invitation Accepted",
	}
	notificationUser := &models.NotificationUser{
		Name:  user.FirstName,
		Email: user.Email,
	}
	return c.SendNotification(ctx, notificationUser, constant.NotificationTemplateUserInvitationAccepted, content)
}

func (c *Core) Logout(ctx context.Context, user *models.User) error {
	return nil
}

func (c *Core) RefreshTokens(ctx context.Context, user *models.User) *response.Response {
	result, err := c.generateTokens(ctx, user)
	if err != nil {
		return response.ServerError(err)
	}
	return response.Success(constants.TokenRefreshSuccessful, result)
}

func (c *Core) generateTokens(ctx context.Context, user *models.User) (*dtos.AuthenticatedUser, error) {
	business, err := c.repo.GetBusiness(ctx, helpers.Map{"id": user.BusinessId})
	if err != nil {
		return nil, err
	}
	user.BusinessName = business.CompanyName
	user.BusinessStatus = business.Status
	user.RegistrationLevel = business.RegistrationLevel

	// generate jwt tokens
	tokens, err := c.middleware.Jwt.CreateAuthRefreshTokens(ctx, user)
	if err != nil {
		return nil, message.ErrCouldNotGenerateToken
	}
	authUser := dtos.AuthenticatedUser{
		User:         user,
		AccessToken:  tokens.AccessToken,
		RefreshToken: tokens.RefreshToken,
	}

	// return user with token
	return &authUser, nil
}

// Initiate2FA handles the 2FA process initialization
func (c *Core) Initiate2FA(ctx context.Context, input dtos.Initiate2FADto, source *models.AuditSource) *response.Response {
	user, err := c.repo.GetUserByEmail(ctx, input.Email)
	if err != nil {
		return response.ServerError(err)
	}
	if user.Status != constant.UserStatusActive.ToString() {
		return response.BadRequest(err, constants.HttpStatusInactiveUser)
	}

	// get business
	business, err := c.repo.GetBusiness(ctx, helpers.Map{"id": user.BusinessId})
	if err != nil {
		return response.ServerError(message.ErrBusinessNotFound)
	}

	// check if business is active
	if business.Status != constants.BusinessStatusActive.ToString() {
		return response.BadRequest(message.ErrBusinessNotActive)
	}

	// check if the user has completed 2FA prior now
	if user.TwoFaSetupAt != nil && user.TwoFaKey != nil {
		c.log.Debug("2fa already set up")
		return response.BadRequest(message.Err2faAlreadySetup)
	}

	key, err := c.twoFAService.GenerateNewKey(twoFAIssuer, user.Email)
	if err != nil {
		return response.ServerError(message.ErrUnableToGenerate2fa)
	}

	// store the details in the DB
	user.TwoFaKey = &key.Secret

	err = c.repo.UpdateUserByID(ctx, user.Id, user)
	if err != nil {
		return response.ServerError(message.ErrUnableToGenerate2fa)
	}

	// TODO: send to audit log
	return response.Success(constants.TwoFAInitiatedSuccessfully, dtos.TwoFADetailsResponseDto{
		QRCode: key.QRImage,
	})
}

// Complete2FA handles the 2FA process completion
func (c *Core) Complete2FA(ctx context.Context, input dtos.Confirm2FADto, source *models.AuditSource) *response.Response {
	user, err := c.repo.GetUserByEmail(ctx, input.Email)
	if err != nil {
		return response.ServerError(err)
	}
	if user.Status != constant.UserStatusActive.ToString() {
		return response.BadRequest(err, constants.HttpStatusInactiveUser)
	}

	// get business
	business, err := c.repo.GetBusiness(ctx, helpers.Map{"id": user.BusinessId})
	if err != nil {
		return response.ServerError(message.ErrBusinessNotFound)
	}

	// check if business is active
	if business.Status != constants.BusinessStatusActive.ToString() {
		return response.BadRequest(message.ErrBusinessNotActive)
	}

	// check if the user has initiated 2FA prior now
	if user.TwoFaKey == nil {
		c.log.Debug("2fa not set up")
		return response.BadRequest(message.Err2faNotSetup)
	}

	if c.Config.AppEnv != "prod" {
		if !strings.EqualFold(input.Code, "123456") {
			return response.BadRequest(message.ErrInvalid2faCode)
		}
	} else {
		if invalid := c.twoFAService.ValidateCode(input.Code, *user.TwoFaKey); !invalid {
			return response.BadRequest(message.ErrInvalid2faCode)
		}
	}

	// store the details in the DB
	user.TwoFaSetupAt = helpers.PointerTime(time.Now().UTC())

	err = c.repo.UpdateUserByID(ctx, user.Id, user)
	if err != nil {
		return response.ServerError(message.ErrSomethingWentWrong)
	}

	// TODO: send to audit log

	return nil
}

// Verify2FA handles verifying the 2FA code
func (c *Core) Verify2FA(ctx context.Context, input dtos.Confirm2FADto, source *models.AuditSource) *response.Response {
	user, err := c.repo.GetUserByEmail(ctx, input.Email)
	if err != nil {
		return response.ServerError(err)
	}
	if user.Status != constant.UserStatusActive.ToString() {
		return response.BadRequest(err, constants.HttpStatusInactiveUser)
	}

	// get business
	business, err := c.repo.GetBusiness(ctx, helpers.Map{"id": user.BusinessId})
	if err != nil {
		return response.ServerError(message.ErrBusinessNotFound)
	}

	// check if business is active
	if business.Status != constants.BusinessStatusActive.ToString() {
		return response.BadRequest(message.ErrBusinessNotActive)
	}

	// check if the user has initiated 2FA prior now
	if user.TwoFaKey == nil || user.TwoFaSetupAt == nil {
		c.log.Debug("2fa not set up")
		return response.BadRequest(message.Err2faNotSetup)
	}

	if c.Config.AppEnv != "prod" {
		if !strings.EqualFold(input.Code, "123456") {
			return response.BadRequest(message.ErrInvalid2faCode)
		}
	} else {
		if isValid := c.twoFAService.ValidateCode(input.Code, *user.TwoFaKey); !isValid {
			return response.BadRequest(message.ErrInvalid2faCode)
		}
	}

	//TODO: plug this into the login flow to generate a token here and not in login function
	// generate tokens
	// TODO: send to audit log
	return response.Success(constants.TwoFAVerifiedSuccessfully, true)
}
