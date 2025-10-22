package dtos

import (
	"backend.app/src/common/constant"
	"github.com/Vaulta-Inc/go-internals/common/constants"
)

// SignUpBusinessDto data object to sign up a business.
type SignUpBusinessDto struct {
	FirstName         string                 `json:"first_name" validate:"required,min=2,max=50"`
	LastName          string                 `json:"last_name" validate:"required,min=2,max=50"`
	Email             string                 `json:"email" validate:"required,email"`
	BusinessName      string                 `json:"business_name" validate:"required,min=2,max=100"`
	Website           *string                `json:"website" validate:"omitempty,url"`
	Description       *string                `json:"description" validate:"omitempty,min=2,max=500"`
	PhoneNumber       string                 `json:"phone_number" validate:"required,is_phone"`
	Country           string                 `json:"country" validate:"required,len=2"`
	BusinessType      constants.BusinessType `json:"business_type" validate:"required,is_enum"`
	OtherBusinessType *string                `json:"other_business_type" validate:"required_if=BusinessType others"`
}

// InviteBusinessDto data object used to invite a business.
type UpdateBusinessDto struct {
	Email             *string                 `json:"email,omitempty" validate:"omitempty,email"`
	CompanyName       *string                 `json:"company_name,omitempty" validate:"omitempty,min=2,max=100"`
	Website           *string                 `json:"website,omitempty" validate:"omitempty,url"`
	Description       *string                 `json:"description" validate:"omitempty,min=2,max=500"`
	PhoneNumber       *string                 `json:"phone_number,omitempty" validate:"omitempty,is_phone"`
	BusinessType      *constants.BusinessType `json:"business_type,omitempty" validate:"omitempty,is_enum"`
	OtherBusinessType *string                 `json:"other_business_type,omitempty" validate:"required_if=BusinessType others,min=2,max=50"`
}

// CompanyInformationDto data object to collect other business information
type CompanyInformationDto struct {
	PreviousCompanyName    *string                            `json:"previous_company_name" validate:"omitempty,min=3,max=200"`
	RegistrationType       constants.BusinessRegistrationType `json:"registration_type" validate:"required,is_enum"`
	IsRegulated            bool                               `json:"is_regulated"`
	RegulatoryBody         *string                            `json:"regulatory_body" validate:"required_if=IsRegulated true"`
	IncorporationNumber    string                             `json:"incorporation_number" validate:"required,min=3,max=100"`
	IncorporationDate      string                             `json:"incorporation_date" validate:"is_date,before_now"`
	ClientCountries        []string                           `json:"client_countries" validate:"required,dive,min=2,max=50"`
	CountryOfIncorporation string                             `json:"country_of_incorporation" validate:"required"`
	TaxNumber              string                             `json:"tax_number" validate:"required,min=2,max=100"`
}

type ReSubmitCompanyInformationDto struct {
	PreviousCompanyName    *string                             `json:"previous_company_name" validate:"omitempty,min=3,max=200"`
	RegistrationType       *constants.BusinessRegistrationType `json:"registration_type" validate:"omitempty,is_enum"`
	IsRegulated            bool                                `json:"is_regulated"`
	RegulatoryBody         *string                             `json:"regulatory_body" validate:"required_if=IsRegulated true,omitempty"`
	IncorporationNumber    *string                             `json:"incorporation_number" validate:"omitempty,min=3,max=100,alphanum"`
	IncorporationDate      *string                             `json:"incorporation_date" validate:"omitempty,is_date,before_now"`
	ClientCountries        []string                            `json:"client_countries" validate:"omitempty,dive,min=2,max=50"`
	CountryOfIncorporation *string                             `json:"country_of_incorporation" validate:"omitempty,min=2,max=100"`
	TaxNumber              *string                             `json:"tax_number" validate:"omitempty,min=2,max=100"`
}

// TransactionProfileDto data object to submit transaction profile
type TransactionProfileDto struct {
	PurposeOfAccount              string                     `json:"purpose_of_account" validate:"required,min=2,max=100"`
	ExpectedTransactionCurrencies []constants.Currency       `json:"expected_transaction_currencies" validate:"required,dive,is_enum"`
	ExpectedMonthlyTurnover       constant.Turnover          `json:"expected_monthly_turnover" validate:"required,is_enum"`
	ExpectedAnnualTurnover        constant.Turnover          `json:"expected_annual_turnover" validate:"required,is_enum"`
	NumberOfMonthlyTransactions   constant.NumOfTransactions `json:"number_of_monthly_transaction" validate:"required,is_enum"`
	SourceOfFund                  string                     `json:"source_of_fund" validate:"required,max=200"`
}

// ResubmitTransactionProfileDto data object to re-submit transaction profile
type ResubmitTransactionProfileDto struct {
	PurposeOfAccount              *string                     `json:"purpose_of_account" validate:"omitempty,min=2,max=100"`
	ExpectedTransactionCurrencies []constants.Currency        `json:"expected_transaction_currencies" validate:"omitempty,dive,is_enum"`
	ExpectedMonthlyTurnover       *constant.Turnover          `json:"expected_monthly_turnover" validate:"omitempty,is_enum"`
	ExpectedAnnualTurnover        *constant.Turnover          `json:"expected_annual _turnover" validate:"omitempty,is_enum"`
	NumberOfMonthlyTransactions   *constant.NumOfTransactions `json:"number_of_monthly_transaction" validate:"omitempty,is_enum"`
	SourceOfFund                  *string                     `json:"source_of_fund" validate:"omitempty,max=200"`
}

// EntityAddressDto the entity address dto
type EntityAddressDto struct {
	CountryOfOperation  string  `json:"country_of_operation" validate:"required,min=2"`
	FullBusinessAddress string  `json:"full_business_address" validate:"required,min=3,max=200"`
	State               string  `json:"state" validate:"required,min=3,max=200"`
	City                string  `json:"city" validate:"required,min=3,max=200"`
	PostalCode          string  `json:"postal_code" validate:"required,numeric"`
	SameAsOfficeAddress bool    `json:"same_as_office_address"`
	OperationalAddress  *string `json:"operational_address" validate:"omitempty,min=3,max=200"`
}

// ResubmitEntityAddressDto the re submit entity address dto
type ResubmitEntityAddressDto struct {
	CountryOfOperation  *string `json:"country_of_operation" validate:"required,min=3,max=20"`
	FullBusinessAddress *string `json:"full_business_address" validate:"required,min=3,max=200"`
	State               *string `json:"state" validate:"required,min=3,max=200"`
	City                *string `json:"city" validate:"required,min=3,max=200"`
	PostalCode          *string `json:"postal_code" validate:"required,numeric"`
	SameAsOfficeAddress bool    `json:"same_as_office_address"`
	OperationalAddress  *string `json:"operational_address" validate:"omitempty,min=3,max=200"`
}

// ContactPersonInformationDto the contact person dto
type ContactPersonInformationDto struct {
	FirstName    string                 `json:"first_name" validate:"required,alpha,min=2,max=100"`
	LastName     string                 `json:"last_name" validate:"required,alpha,min=2,max=100"`
	Email        string                 `json:"email" validate:"required,email"`
	PhoneNumber  string                 `json:"phone_number" validate:"required,e164"`
	Gender       constants.Gender       `json:"gender" validate:"required,is_enum"`
	DateOfBirth  string                 `json:"date_of_birth" validate:"required,is_date,before_now,is_adult"`
	IdentityType constants.IdentityType `json:"government_issued_id_type" validate:"required,is_enum"`
	IdNumber     string                 `json:"government_issued_id_number" validate:"required,min=2,max=20,alphanum"`
}

// ResubmitContactPersonInformationDto the re-submit contact person dto
type ResubmitContactPersonInformationDto struct {
	FirstName    *string                 `json:"first_name" validate:"omitempty,alpha,min=2,max=100"`
	LastName     *string                 `json:"last_name" validate:"omitempty,alpha,min=2,max=100"`
	Email        *string                 `json:"email" validate:"omitempty,email"`
	PhoneNumber  *string                 `json:"phone_number" validate:"omitempty,e164"`
	Gender       *constants.Gender       `json:"gender" validate:"omitempty,is_enum"`
	DateOfBirth  *string                 `json:"date_of_birth" validate:"omitempty,is_date,before_now,is_adult"`
	IdentityType *constants.IdentityType `json:"government_issued_id_type" validate:"omitempty,is_enum"`
	IdNumber     *string                 `json:"government_issued_id_number" validate:"omitempty,min=2,max=20,alphanum"`
}
