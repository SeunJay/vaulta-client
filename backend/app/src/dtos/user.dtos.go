package dtos

import (
	"mime/multipart"
)

type (
	DeactivationReason string

	EmailDto struct {
		Email string `json:"email" validate:"required,email,is_org_email"`
	}
	EmailTokenDto struct {
		Token string `json:"token" validate:"required,len=6"`
		Email string `json:"email" validate:"required,email,is_org_email"`
	}
	AddPinDto struct {
		Pin      string `json:"pin" validate:"required,len=4"`
		Password string `json:"password" validate:"required,is_password"`
	}

	UpdatePersonalInfoDto struct {
		Phone       string `json:"phone" validate:"required,is_phone"`
		Gender      Gender `json:"gender" validate:"required,is_enum"`
		DateOfBirth string `json:"date_of_birth" validate:"required,is_date"`
		Country     string `json:"country" validate:"required,len=2"`
		State       string `json:"state" validate:"required,min=2,max=30"`
		City        string `json:"city" validate:"required,min=2,max=20"`
		PostalCode  string `json:"postal_code" validate:"required,len=6"`
		Address     string `json:"address" validate:"required,min=6,max=50"`
	}

	DeactivateUserDto struct {
		Pin    string             `json:"pin" validate:"required,len=4"`
		Reason DeactivationReason `json:"reason" validate:"required,is_enum"`
	}

	UploadImageDto struct {
		Image *multipart.FileHeader `form:"image" validate:"required,is_file"`
	}
	Gender string
)
