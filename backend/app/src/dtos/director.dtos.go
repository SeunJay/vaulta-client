package dtos

import (
	"mime/multipart"

	"github.com/Vaulta-Inc/go-internals/common/constants"
)

// AddDirectorDto the data object used to add a new director
type AddDirectorDto struct {
	IsSoleBeneficiary  bool                   `form:"is_sole_benefiary"`
	Title              string                 `form:"title" validate:"required,alpha,min=1,max=10"`
	FullName           string                 `form:"full_name" validate:"required,min=2,max=50"`
	PhoneNumber        string                 `form:"phone_number" validate:"required,is_phone"`
	Gender             constants.Gender       `form:"gender" validate:"required,is_enum"`
	DateOfBirth        string                 `json:"date_of_birth" validate:"required,before_now,is_adult"`
	ValidIdType        constants.IdentityType `form:"valid_id_type" validate:"required,is_enum"`
	ValidIdNumber      string                 `form:"valid_id_number" validate:"required,min=2,max=50"`
	CountryOfResidence string                 `form:"country_of_residence" validate:"required,alpha,min=2,max=50"`
	Citizenship        string                 `form:"citizenship" validate:"required,alpha,min=2,max=20"`
	Shares             float64                `form:"shares" validate:"required"`
	Bvn                *string                `form:"bvn" validate:"required_if=Citizenship nigerian,omitempty,numeric,len=11"`
	Address            string                 `form:"address" validate:"required,min=3,max=200"`
	State              string                 `form:"state" validate:"required,min=3,max=50"`
	PostalCode         string                 `form:"postal_code" validate:"required,numeric,max=10"`
	ValidIdCardFile    *multipart.FileHeader  `form:"valid_id_file" validate:"required,file"`
	ProofOfAddressFile *multipart.FileHeader  `form:"proof_of_address_file" validate:"required,file"`
	Pep                bool                   `form:"pep"`
}

// ReSubmitDirectorDto the data object used to resubmit a director's info
type ReSubmitDirectorDto struct {
	IsSoleBeneficiary  *bool                   `form:"is_sole_benefiary"`
	Title              *string                 `form:"title" validate:"omitempty,alpha,min=1,max=10"`
	FullName           *string                 `form:"full_name" validate:"omitempty,min=2,max=50"`
	PhoneNumber        *string                 `form:"phone_number" validate:"omitempty,is_phone"`
	Gender             *constants.Gender       `form:"gender" validate:"omitempty,is_enum"`
	DateOfBirth        *string                 `json:"date_of_birth" validate:"omitempty,before_now,is_adult"`
	ValidIdType        *constants.IdentityType `form:"valid_id_type" validate:"omitempty,is_enum"`
	ValidIdNumber      *string                 `form:"valid_id_number" validate:"omitempty,min=2,max=50"`
	CountryOfResidence *string                 `form:"country_of_residence" validate:"omitempty,alpha,min=2,max=50"`
	Citizenship        *string                 `form:"citizenship" validate:"omitempty,alpha,min=2,max=20"`
	Shares             *float64                `form:"shares" validate:"omitempty"`
	Bvn                *string                 `form:"bvn" validate:"required_if=Citizenship nigerian,omitempty,numeric,len=11"`
	Address            *string                 `form:"address" validate:"omitempty,min=3,max=200"`
	State              *string                 `form:"state" validate:"omitempty,min=3,max=50"`
	PostalCode         *string                 `form:"postal_code" validate:"omitempty,numeric,max=10"`
	ValidIdCardFile    *multipart.FileHeader   `form:"valid_id_file" validate:"omitempty,file"`
	ProofOfAddressFile *multipart.FileHeader   `form:"proof_of_address_file" validate:"omitempty,file"`
	Pep                *bool                   `form:"pep"`
}
