package dtos

import (
	"mime/multipart"

	"github.com/Vaulta-Inc/go-internals/common/constants"
)

// AddDirectorDto the data object used to add a new director
type AddDirectorDto struct {
	IsUbo              bool                   `form:"is_ubo"`
	Title              constants.Title        `form:"title" validate:"required,is_enum"`
	FirstName          string                 `form:"first_name" validate:"required,min=2,max=50"`
	LastName           string                 `form:"last_name" validate:"required,min=2,max=50"`
	MiddleName         *string                `form:"first_name" validate:"omitempty,min=2,max=50"`
	PhoneNumber        string                 `form:"phone_number" validate:"required,e164"`
	Gender             constants.Gender       `form:"gender" validate:"required,is_enum"`
	Email              string                 `form:"email" validate:"required,email"`
	City               string                 `form:"city" validate:"required,min=2,max=20"`
	DateOfBirth        string                 `form:"date_of_birth" validate:"required,before_now,is_adult"`
	ValidIdType        constants.IdentityType `form:"valid_id_type" validate:"required,is_enum"`
	ValidIdNumber      string                 `form:"valid_id_number" validate:"required,alphanum,min=2,max=50"`
	CountryOfResidence string                 `form:"country_of_residence" validate:"required,alpha,min=2,max=50"`
	Citizenship        string                 `form:"citizenship" validate:"required,alpha,min=2,max=20"`
	Shares             float64                `form:"shares" validate:"required,numeric,is_percent"`
	Bvn                *string                `form:"bvn" validate:"required_if=Citizenship nigerian Citizenship Nigerian,omitempty,numeric,len=11"`
	Address            string                 `form:"address" validate:"required,min=3,max=200"`
	State              string                 `form:"state" validate:"required,min=3,max=50"`
	PostalCode         string                 `form:"postal_code" validate:"required,numeric,max=10"`
	ValidIdCardFile    *multipart.FileHeader  `form:"valid_id_file" validate:"required,is_file"`
	ProofOfAddressFile *multipart.FileHeader  `form:"proof_of_address_file" validate:"required,is_file"`
	Pep                bool                   `form:"pep"`
}

// ReSubmitDirectorDto the data object used to resubmit a director's info
type ReSubmitDirectorDto struct {
	IsUbo              *bool                   `form:"is_ubo"`
	Title              *constants.Title        `form:"title" validate:"omitempty,is_enum"`
	FirstName          *string                 `form:"first_name" validate:"required,min=2,max=50"`
	LastName           *string                 `form:"last_name" validate:"required,min=2,max=50"`
	MiddleName         *string                 `form:"first_name" validate:"omitempty,min=2,max=50"`
	PhoneNumber        *string                 `form:"phone_number" validate:"omitempty,e164"`
	Gender             *constants.Gender       `form:"gender" validate:"omitempty,is_enum"`
	DateOfBirth        *string                 `form:"date_of_birth" validate:"omitempty,before_now,is_adult"`
	Email              *string                 `form:"email" validate:"omitempty,email"`
	City               *string                 `form:"city" validate:"omitempty,min=2,max=20"`
	ValidIdType        *constants.IdentityType `form:"valid_id_type" validate:"omitempty,is_enum"`
	ValidIdNumber      *string                 `form:"valid_id_number" validate:"omitempty,alphanum,min=2,max=50"`
	CountryOfResidence *string                 `form:"country_of_residence" validate:"omitempty,alpha,min=2,max=50"`
	Citizenship        *string                 `form:"citizenship" validate:"omitempty,alpha,min=2,max=20"`
	SharesHeld         *float64                `form:"shares_held" validate:"omitempty,numeric,is_percent"`
	Bvn                *string                 `form:"bvn" validate:"required_if=Citizenship nigerian,omitempty,numeric,len=11"`
	Address            *string                 `form:"address" validate:"omitempty,min=3,max=200"`
	State              *string                 `form:"state" validate:"omitempty,min=3,max=50"`
	PostalCode         *string                 `form:"postal_code" validate:"omitempty,numeric,max=10"`
	ValidIdCardFile    *multipart.FileHeader   `form:"valid_id_file" validate:"omitempty,is_file"`
	ProofOfAddressFile *multipart.FileHeader   `form:"proof_of_address_file" validate:"omitempty,is_file"`
	Pep                *bool                   `form:"pep"`
}
