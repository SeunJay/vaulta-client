package core

import (
	"fmt"
	"strings"

	"backend.app/src/common/message"
	"backend.app/src/dtos"
	"github.com/Vaulta-Inc/go-internals/common/constants"
	"github.com/Vaulta-Inc/go-internals/common/helpers"
	"github.com/Vaulta-Inc/go-internals/response"

	"github.com/Vaulta-Inc/go-internals/models"

	"context"
)

// InviteUser sends an invitation link to the new user to be onboarded
func (c *Core) InviteUser(ctx context.Context, user *models.User, data *dtos.InviteUserDto, source *models.AuditSource) *response.Response {
	data.Email = strings.ToLower(data.Email)
	// check if user exists
	existingUser, err := c.repo.GetSingleUser(ctx, helpers.Map{"email": data.Email})
	if err != nil && err != message.ErrUserNotFound {
		return response.ServerError(err)
	}

	if existingUser == nil {
		// get role with slug
		// role, err := c.repo.GetRole(ctx, helpers.Map{"slug": data.RoleSlug})
		// if err != nil {
		// 	return response.ServerError(err)
		// }
		// create admin with the roles gotten
		newUserObj := &models.User{
			Email: data.Email,
			//RoleId: role.Id,
			Status: constants.UserStatusPendingConfirmation,
		}
		newUser, err := c.repo.RegisterUser(ctx, newUserObj)
		if err != nil {
			return response.ServerError(err)
		}
		// create state token and send email to amin
		err = c.sendInviteAdminNotification(ctx, newUser, user)
		if err != nil {
			return response.ServerError(err)
		}
		c.logUserInvited(ctx, newUser, user, newUser.Id, source)
	} else {
		if existingUser.Status == constants.UserStatusPendingConfirmation {
			// create state token and send email to admin
			err = c.sendInviteAdminNotification(ctx, existingUser, user)
			if err != nil {
				return response.ServerError(err)
			}
			c.logUserInvited(ctx, existingUser, user, existingUser.Id, source)
		} else {
			//return message.ErrAlreadyActivated
			return response.BadRequest(message.ErrAlreadyActivated)
		}

	}
	return response.Success(constants.SuccessfullySentInvitation, nil)
}

func (c *Core) sendInviteAdminNotification(ctx context.Context, user, Inviter *models.User) error {
	duration := helpers.GetDurationFromTimeString(string(constants.TokenTtlState))
	stateToken := c.TokenService.SetStateToken(ctx, user.Id.String(), &duration, false)

	content := map[string]interface{}{
		"stateToken": fmt.Sprintf("%s/auth/invite?stateToken=%s", c.Config.WebAppDomain, stateToken),
		"firstName":  helpers.ToTitleCase(user.Email),
		"email":      user.Email,
		"invitedBy":  fmt.Sprintf("%s %s", Inviter.FirstName, Inviter.LastName),
		"subject":    "Invitation Email",
	}
	emailUser := &models.NotificationUser{
		Email: user.Email,
	}
	return c.SendNotification(ctx, emailUser, models.NotificationTemplateAdminInvitation, content)
}

func (c *Core) AcceptInvite(ctx context.Context, user *models.User, data *dtos.AcceptInviteDto, source *models.AuditSource) *response.Response {
	// update user
	update := models.User{
		FirstName:    data.FirstName,
		LastName:     data.LastName,
		PasswordHash: helpers.Hash(data.Password),
		Status:       constants.UserStatusActive,
	}

	err := c.repo.UpdateUserByID(ctx, user.Id, &update)
	if err != nil {
		return response.ServerError(err)
	}

	if err = c.sendInvitationAcceptedNotification(ctx, data.FirstName, user.Email); err != nil {
		return response.ServerError(err)
	}
	// add to audit log
	c.logUserInvitationAccepted(ctx, user, user.Id, source)
	return response.Success(constants.SuccessfullyAcceptedInvitation, nil)
}

func (c *Core) sendInvitationAcceptedNotification(ctx context.Context, name, email string) error {
	content := map[string]interface{}{
		"firstName": name,
		"email":     email,
		"subject":   "Invitation Accepted",
	}
	notificationUser := &models.NotificationUser{
		Name:  name,
		Email: email,
	}
	return c.SendNotification(ctx, notificationUser, models.NotificationTemplateAdminInvitationAccepted, content)
}

func (c *Core) Login(ctx context.Context, data dtos.SignInDto, source *models.AuditSource) *response.Response {
	user, err := c.repo.GetSingleUser(ctx, helpers.Map{"email": data.Email})
	if err != nil && err != message.ErrAdminNotFound {
		return response.ServerError(err)
	}
	// validate password
	if user == nil {
		return response.BadRequest(message.ErrIncorrectLogin)
	}

	if user.Status != constants.UserStatusActive {
		//return nil, message.ErrInactiveUser
		return response.BadRequest(message.ErrInactiveUser, constants.HttpStatusInactiveUser)
	}

	if err = c.sendAuthTokenNotification(ctx, user, "login.token"); err != nil {
		return response.ServerError(err)
	}
	// add to audit log
	c.logUserLoginRequested(ctx, user, user.Id, source)
	return response.Success(constants.LoginTokenSentSuccessfully, nil)
}

func (c *Core) ConfirmLoginToken(ctx context.Context, data *dtos.ConfirmLoginDto, source *models.AuditSource) *response.Response {
	user, err := c.repo.GetSingleUser(ctx, helpers.Map{"email": data.Email})
	if err != nil {
		return response.ServerError(err)
	}
	key := fmt.Sprintf("%s:%s", constants.RedisKeyAdminLoginToken, user.Email)
	valid := c.TokenService.ValidateToken(ctx, key, data.Token)
	if !valid {
		return response.BadRequest(message.ErrInvalidToken, constants.HttpStatusInvalidToken)
	}

	result, err := c.generateTokens(ctx, user)
	if err != nil {
		return response.ServerError(err)
	}
	// add to audit log
	c.logUserLoggedIn(ctx, user, user.Id, source)
	// delete token
	c.redisService.Delete(ctx, key)

	return response.Success(constants.LoginSuccessful, result)
}

func (c *Core) sendAuthTokenNotification(ctx context.Context, user *models.User, tokenType string) error {
	key := fmt.Sprintf("%s:%s", constants.RedisKeyAdminLoginToken, user.Email)
	duration := helpers.GetDurationFromTimeString(string(constants.TokenTtlAuth))
	token := c.TokenService.SetToken(ctx, key, &duration)
	//return c.slack.SendInfoMessage(tokenType, token, []string{admin.SlackId})
	fmt.Println(token)

	return nil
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
