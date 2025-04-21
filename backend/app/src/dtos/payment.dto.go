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
