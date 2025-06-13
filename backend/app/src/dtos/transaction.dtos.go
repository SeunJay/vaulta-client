package dtos

import "github.com/Vaulta-Inc/go-internals/common/constants"

type (
	GetTransactionsAnalyticsDto struct {
		FromCurrency constants.Currency `json:"from_currency" validate:"required,is_enum"`
		ToCurrency   constants.Currency `json:"to_currency" validate:"required,is_enum"`
	}

	TransactionsSum struct {
		TotalAmount int64 `json:"total_amount"`
		TotalFees   int64 `json:"total_fees"`
	}

	PaymentMode     string
	TransactionType string
)
