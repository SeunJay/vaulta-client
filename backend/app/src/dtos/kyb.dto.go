package dtos

// ConfirmBiometricVerificationDto the data object to confirm biometric verification
type SendBiometricVerificationDto struct {
	Email string `json:"email" validate:"required,email"`
	City  string `json:"city" validate:"required,min=2,max=50"`
	Name  string `json:"name" validate:"required,min=2,max=100"`
}

// ResendBiometricVerificationDto the data object to resend biometric verification
type ResendBiometricVerificationDto struct {
	Email *string `json:"email" validate:"omitempty,email"`
	City  *string `json:"city" validate:"omitempty,min=2,max=50"`
	Name  *string `json:"name" validate:"omitempty,min=2,max=100"`
}
