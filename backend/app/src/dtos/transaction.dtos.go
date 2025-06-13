package dtos

type (
	TransactionAnalytics struct {
		TotalInflow          int64 `json:"totalInflow"`
		TotalOutflow         int64 `json:"totalOutflow"`
		NumberOfTransactions int64 `json:"number_of_transactions"`
	}

	TransactionsSum struct {
		TotalAmount int64 `json:"total_amount"`
		TotalFees   int64 `json:"total_fees"`
	}

	PaymentMode     string
	TransactionType string
)
