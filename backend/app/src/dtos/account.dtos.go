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
		Id                      uuid.UUID         `json:"id" gorm:"column:id;PRIMARY_KEY;type:uuid;default:gen_random_uuid()"`
		BusinessId              uuid.UUID         `json:"business_id"`
		BalanceId               uuid.UUID         `json:"balance_id"`
		DefaultAccountDetailsId *uuid.UUID        `json:"default_account_details_id"`
		Currency                string            `json:"currency"`
		Status                  string            `json:"status"`
		CreatedAt               time.Time         `json:"created_at"`
		UpdatedAt               *time.Time        `json:"updated_at,omitempty"`
		DefaultAccountDetails   *AccountDetailDto `json:"default_account_details,omitempty"`
		Balance                 *BalanceDto       `json:"balance"`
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
		Id               uuid.UUID       `json:"id"`
		Total            models.BigFloat `json:"total"`
		AvailableBalance models.BigFloat `json:"available_balance"`
		Pending          models.BigFloat `json:"pending"`
		Frozen           models.BigFloat `json:"frozen"`
		ChangeAmount     models.BigFloat `json:"change_amount"`
		LockedAmount     models.BigFloat `json:"locked_amount"`
		Currency         string          `json:"currency"`
		HasMinor         bool            `json:"has_minor"`
		Mode             string          `json:"mode"`
	}

	AccountsResponseDto struct {
		Accounts []*AccountResponseDto `json:"accounts"`
		PageInfo models.PagingInfo     `json:"paging"`
	}
)
