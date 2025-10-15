package dtos

import (
	"backend.app/src/common/constant"
	"github.com/Vaulta-Inc/go-internals/models"
)

type InviteUserDto struct {
	Email    string            `json:"email" validate:"required,email"`
	RoleSlug constant.UserRole `json:"role_slug" validate:"required,is_enum"`
}

type SignInDto struct {
	Email    string `json:"email" validate:"required,email"`
	Password string `json:"password" validate:"required"`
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

// data object to reset a user password
type ResetPasswordDto struct {
	Email    string `json:"email" validate:"required,email"`
	Password string `json:"password" validate:"required,is_password"`
	Token    string `json:"token" validate:"required,len=6"`
}

// ChangePasswordDto data object to change a user password
type ChangePasswordDto struct {
	OldPassword string `json:"old_password" validate:"required"`
	NewPassword string `json:"new_password" validate:"required,is_password"`
}

// AcceptInviteDto data object to accept an invitation
type AcceptInviteDto struct {
	FirstName string `json:"first_name" validate:"required,min=3,max=50"`
	LastName  string `json:"last_name" validate:"required,min=3,max=50"`
	Password  string `json:"password" validate:"required,is_password"`
}

type ConfirmLoginDto struct {
	Email string `json:"email" validate:"required,email"`
	Token string `json:"token" validate:"required,len=6"`
}

// AuthTokens data object to return an auth user's tokens
type AuthTokens struct {
	AccessToken  string
	RefreshToken string
}

type DecodedStateToken struct {
	UserID string
	Code   string
}

type Confirm2FADto struct {
	Code string `json:"code" validate:"required,len=6"`
}

type TwoFARecoveryCodesResponseDto struct {
	RecoveryCodes []string `json:"recovery_codes"`
}

type Reset2FADto struct {
	Token         string   `json:"token" validate:"required,len=6"`
	RecoveryCodes []string `json:"recovery_codes" validate:"required"`
}

type TwoFADetailsResponseDto struct {
	QRCode string `json:"qr_code"`
}

type ApiKeyResponseDto struct {
	ApiKey string `json:"api_key"`
}
