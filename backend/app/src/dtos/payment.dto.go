package dtos

import (
	"backend.app/src/common/constant"
	"github.com/Vaulta-Inc/go-internals/common/constants"
	"github.com/google/uuid"
)

type TransferDto struct {
	FromAmount   float64            `json:"from_amount" validate:"required,numeric"`
	FromCurrency constants.Currency `json:"from_currency" validate:"required,is_enum"`
	BalanceId    uuid.UUID          `json:"balance_id" validate:"required"`
}

type SinglePayOutDto struct {
	AccountId     uuid.UUID          `json:"account_id" validate:"required,is_uuid"`
	BeneficiaryId uuid.UUID          `json:"beneficiary_id" validate:"required,is_uuid"`
	Amount        float64            `json:"from_amount" validate:"required,numeric"`
	Currency      constants.Currency `json:"from_currency" validate:"required,is_enum"`
	Narration     string             `json:"narration" validate:"required,min=3,max=50"`
	TwoFACode     string             `json:"two_fa_code" validate:"required,len=6"`
}

type InstantFiatToCryptoTransferDto struct {
	FromCurrency     constants.Currency    `json:"from_currency" validate:"required,is_enum"`
	ToCurrency       constants.Currency    `json:"to_currency" validate:"required,is_enum"`
	ToNetwork        constants.Network     `json:"to_network" validate:"required,is_enum"`
	Amount           float64               `json:"amount" validate:"required,numeric"`         // min=5000
	Narration        string                `json:"narration" validate:"required,min=3,max=50"` // purpose
	ExternalWalletId *uuid.UUID            `json:"external_wallet_id" validate:"required,uuid"`
	TransferType     constant.TransferType `json:"transfer_type" validate:"required,is_enum"`
	ExchangeRateId   uuid.UUID             `json:"exchange_rate_id" validate:"required,uuid"`
	TwoFACode        string                `json:"two_fa_code" validate:"required,len=6"`
}
