package constant

type (
	TransactionMode   string
	TransactionType   string
	TransactionStatus string
	PaymentInstrument string
	Currency          string

	InstantFX string
)

const (
	InstantFXString       InstantFX       = "instant-fx"
	TransactionModeCredit TransactionMode = "credit"
	TransactionModeDebit  TransactionMode = "debit"

	TransactionTypeAccountFunding TransactionType = "account-funding"
	TransactionTypeBankTransfer   TransactionType = "bank-transfer"

	TransactionStatusSuccess         TransactionStatus = "success"
	TransactionStatusPendingReview   TransactionStatus = "pending-review"
	TransactionStatusAwaitingDeposit TransactionStatus = "awaiting-deposit"
	TransactionStatusPending         TransactionStatus = "pending"
	TransactionStatusNew             TransactionStatus = "new"
	TransactionStatusFailed          TransactionStatus = "failed"
	TransactionStatusReversed        TransactionStatus = "reversed"

	PaymentInstrumentCard    PaymentInstrument = "card"
	PaymentInstrumentAccount PaymentInstrument = "account"

	CurrencyNGN Currency = "NGN"
	CurrencyUSD Currency = "USD"
	CurrencyGBP Currency = "GBP"
	CurrencyEUR Currency = "EUR"
)

func (c Currency) ToString() string {
	return string(c)
}

func (c Currency) IsValid() bool {
	switch c {
	case CurrencyEUR,
		CurrencyNGN,
		CurrencyUSD,
		CurrencyGBP:
		return true
	}
	return false
}
