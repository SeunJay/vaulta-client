package dtos

import "github.com/Vaulta-Inc/go-internals/common/constants"

type (
	TransactionsAnalytics struct {
		TotalInflows         float64            `json:"total_inflows"`
		TotalOutflows        float64            `json:"total_outflows"`
		TotalFees            float64            `json:"total_fees"`
		NumberOfTransactions int                `json:"number_of_transactions"`
		Currency             constants.Currency `json:"currency"`
	}

	TransactionsSum struct {
		TotalAmount int64 `json:"total_amount"`
		TotalFees   int64 `json:"total_fees"`
	}

	PaymentMode     string
	TransactionType string
)
