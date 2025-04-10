package dtos

import (
	"github.com/Vaulta-Inc/go-internals/common/constants"
)

// SignUpBusinessDto data object to sign up a business.
type SignUpBusinessDto struct {
	FirstName         string                 `json:"first_name" validate:"required,min=2,max=50"`
	LastName          string                 `json:"last_name" validate:"required,min=2,max=50"`
	Email             string                 `json:"email" validate:"required,email,is_org_email"`
	BusinessName      string                 `json:"business_name" validate:"required,min=2,max=100"`
	Website           string                 `json:"website" validate:"required,url"`
	PhoneNumber       *string                `json:"phone_number" validate:"omitempty,is_phone"`
	Country           string                 `json:"country" validate:"required,len=2"`
	BusinessType      constants.BusinessType `json:"business_type" validate:"required,is_enum"`
	OtherBusinessType *string                `json:"other_business_type" validate:"required_if=BusinessType others"`
}

// InviteBusinessDto data object used to invite a business.
type UpdateBusinessDto struct {
	Email             *string                 `json:"email,omitempty" validate:"omitempty,email,is_org_email"`
	CompanyName       *string                 `json:"company_name,omitempty" validate:"omitempty,min=2,max=100"`
	Website           *string                 `json:"website,omitempty" validate:"omitempty,url"`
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
	IncoporationDate       string                             `json:"incorporation_date" validate:"is_date,before_now"`
	ClientCountries        []string                           `json:"client_countries" validate:"required,dive,min=2,max=50"`
	CountryOfIncorporation string                             `json:"country_of_incorporation" validate:"required"`
	TaxNumber              string                             `json:"tax_number" validate:"required,min=2,max=100"`
}

// TransactionProfileDto data object to submit transaction profile
type TransactionProfileDto struct {
	PurposeOfAccount              string                  `json:"purpose_of_account" validate:"required,min=2,max=100"`
	ExpectedTransactionCurrencies []constants.Currency    `json:"expected_transaction_currencies" validate:"required,is_enum"`
	ExpectedMontlyTurnover        int64                   `json:"expected_montly_turnover" validate:"required,is_amount"`
	ExpectedAnnualTurnover        int64                   `json:"expected_annual _turnover" validate:"required,is_amount"`
	NumberOfMonthlyTransactions   int64                   `json:"number_of_monthly_transaction" validate:"required,is_amount"`
	SourceOfFund                  constants.SourceOfFunds `json:"source_of_fund" validate:"required,is_enum"`
}

// EntityAddressDto the entity address dto
type EntityAddressDto struct {
	CountryOfOperation  string  `json:"country_of_operation" validate:"required"`
	FullBusinessAddress string  `json:"full_business_address" validate:"required,min=3,max=200"`
	State               string  `json:"state" validate:"required,min=3,max=200"`
	City                string  `json:"city" validate:"required,min=3,max=200"`
	PostalCode          string  `json:"postal_code" validate:"required,numeric"`
	SameAsOfficeAddress bool    `json:"same_as_office_address"`
	OperationalAddress  *string `json:"operational_address" validate:"omitempty,min=3,max=200"`
}

type ContactPersonInformationDto struct {
	FirstName    string                 `json:"first_name" validate:"required,alpha,min=2,max=100"`
	LastName     string                 `json:"last_name" validate:"required,alpha,min=2,max=100"`
	Email        string                 `json:"email" validate:"required,email"`
	PhoneNumber  string                 `json:"phone_number" validate:"required,is_phone"`
	Gender       constants.Gender       `json:"gender" validate:"required,is_enum"`
	DateOfBirth  string                 `json:"date_of_birth" validate:"required,is_date"`
	IdentityType constants.IdentityType `json:"government_issued_id_type" validate:"required,is_enum"`
	IdNumber     string                 `json:"government_issued_id_number" validate:"required,min=2,max=20"`
}
