package dtos

import "github.com/Vaulta-Inc/go-internals/models"

type InviteUserDto struct {
	Email    string `json:"email" validate:"required,email,is_staff"`
	RoleSlug string `json:"role_slug" validate:"required"`
}

type SignInDto struct {
	Email    string `json:"email" validate:"required,email,is_staff"`
	Password string `json:"password" validate:"required,is_password"`
}

type SignUpDto struct {
	FirstName    string `json:"first_name" validate:"required,min=3"`
	LastName     string `json:"last_name" validate:"required,min=3"`
	Password     string `json:"password" validate:"required,is_password"`
	Email        string `json:"email" validate:"required,email"`
	ReferralCode string `json:"referral_code" validate:"omitempty"`
}

type AuthenticatedUser struct {
	AccessToken  string       `json:"access_token"`
	User         *models.User `json:"user"`
	RefreshToken string       `json:"refresh_token"`
}

type SetPasscodeInput struct {
	Passcode string `json:"passcode" validate:"required,min=6,max=6"`
}

type AcceptInviteDto struct {
	FirstName string `json:"first_name" validate:"required,min=3,max=50"`
	LastName  string `json:"last_name" validate:"required,min=3,max=50"`
	Password  string `json:"password" validate:"required,is_password"`
}

type ConfirmLoginDto struct {
	Email string `json:"email" validate:"required,email,is_staff"`
	Token string `json:"token" validate:"required,len=6"`
}

type AuthTokens struct {
	AccessToken  string
	RefreshToken string
}

type DecodedStateToken struct {
	UserID string
	Code   string
}
