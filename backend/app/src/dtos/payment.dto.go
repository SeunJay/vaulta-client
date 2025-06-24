package dtos

import (
	"github.com/Vaulta-Inc/go-internals/common/constants"
	"github.com/google/uuid"
)

type TransferDto struct {
	FromAmount   float64            `json:"from_amount" validate:"required,numeric"`
	FromCurrency constants.Currency `json:"from_currency" validate:"required,is_enum"`
	BalanceId    uuid.UUID          `json:"balance_id" validate:"required"`
}

type SinglePayOutDto struct {
	AccountId     uuid.UUID          `json:"account_id" validate:"required"`
	BeneficiaryId uuid.UUID          `json:"beneficiary_id" validate:"required"`
	Amount        float64            `json:"amount" validate:"required,numeric"`
	Currency      constants.Currency `json:"currency" validate:"required,is_enum"`
	Narration     string             `json:"narration" validate:"required,min=3,max=50"`
	TwoFACode     string             `json:"two_fa_code" validate:"required,len=6"`
}

type CurrencySwapDto struct {
	Source       constants.TransactionSource `json:"source" validate:"required,is_enum"`
	SourceId     uuid.UUID                   `json:"source_id" validate:"required"`
	FromAmount   float64                     `json:"from_amount" validate:"required,numeric"`
	FromCurrency constants.Currency          `json:"from_currency" validate:"required,is_enum"`
	FromNetwork  *constants.Network          `json:"from_network" validate:"required,is_enum"`

	Destination   constants.TransactionSource `json:"destination" validate:"required,is_enum"`
	DestinationId uuid.UUID                   `json:"destination_id" validate:"required"`
	ToAmount      float64                     `json:"to_amount" validate:"required,numeric"`
	ToNetwork     *constants.Network          `json:"to_network" validate:"required,is_enum"`
	ToCurrency    constants.Currency          `json:"to_currency" validate:"required,is_enum"`
	Narration     string                      `json:"narration" validate:"required,min=3,max=50"`
	TwoFACode     string                      `json:"two_fa_code" validate:"required,len=6"`
}
