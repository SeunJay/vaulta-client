package dtos

import "github.com/Vaulta-Inc/go-internals/common/constants"

type GetTransactionFeeDto struct {
	Currency        constants.Currency        `json:"currency" validate:"required,is_enum"`
	TransactionType constants.TransactionType `json:"transaction_type" validate:"required,is_enum"`
	Amount          float64                   `json:"amount" validate:"required" validate:"required,is_amount"`
}
