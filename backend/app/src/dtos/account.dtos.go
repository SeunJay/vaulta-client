package dtos

import (
	"time"

	"github.com/google/uuid"

	"github.com/Vaulta-Inc/go-internals/common/constants"
	"github.com/Vaulta-Inc/go-internals/models"
)

type (
	CreateAccountDto struct {
		Currency constants.Currency `json:"currency" validate:"required,is_enum"`
	}

	AccountResponseDto struct {
		Id                    uuid.UUID         `json:"id"`
		BusinessId            uuid.UUID         `json:"business_id"`
		Currency              string            `json:"currency"`
		Status                string            `json:"status"`
		CreatedAt             time.Time         `json:"created_at"`
		UpdatedAt             *time.Time        `json:"updated_at,omitempty"`
		DefaultAccountDetails *AccountDetailDto `json:"default_account_details"`
		Balance               *BalanceDto       `json:"balance"`
	}
	AccountDetailDto struct {
		Id                      uuid.UUID  `json:"id"`
		AccountId               uuid.UUID  `json:"account_id"`
		Provider                string     `json:"provider"`
		AccountType             string     `json:"account_type"`
		Country                 string     `json:"country"`
		AccountName             string     `json:"account_name"`
		AccountNumber           string     `json:"account_number"`
		BankName                string     `json:"bank_name"`
		BankAddress             string     `json:"bank_address"`
		CountryAccountType      *string    `json:"country_account_type,omitempty"`
		CountryTransferCodeType *string    `json:"country_transfer_code_type,omitempty"`
		CountryTransferCode     *string    `json:"country_transfer_code,omitempty"`
		IntlTransferCodeType    *string    `json:"intl_transfer_code_type,omitempty"`
		IntlTransferCode        *string    `json:"intl_transfer_code,omitempty"`
		CreatedAt               time.Time  `json:"created_at"`
		UpdatedAt               *time.Time `json:"updated_at,omitempty"`
	}

	BalanceDto struct {
		Total        float64 `json:"total"`
		LockedAmount float64 `json:"locked_amount"`
		Available    float64 `json:"available"`
		Pending      float64 `json:"pending"`
		Currency     string  `json:"currency"`
		HasMinor     bool    `json:"has_minor"`
	}

	AccountsResponseDto struct {
		Accounts []*AccountResponseDto `json:"accounts"`
		PageInfo models.PagingInfo     `json:"paging"`
	}

	VerifyAccountNumberDto struct {
		AccountNumber string `validate:"required,len=10"`
		BankCode      string `validate:"required,len=6"`
	}

	VerifyMobileMoneyDto struct {
		PhoneNumber  string                 `json:"phone_number" validate:"required,is_phone"`
		CountryCode  constants.Country      `json:"country_code" validate:"required,is_enum"`
		MomoProvider constants.MomoProvider `json:"bank_name" validate:"required,is_enum"`
	}

	VerifiedAccountDto struct {
		AccountName   string `json:"account_name"`
		AccountNumber string `json:"account_number,omitempty"`
		BankCode      string `json:"bank_code,omitempty"`
		BankName      string `json:"bank_name,omitempty"`
	}

	CurrencyDto struct {
		Currency constants.Currency `json:"currency" validate:"required,is_enum"`
	}
)
