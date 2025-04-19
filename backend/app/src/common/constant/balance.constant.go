package constant

type (
	BalanceStatus string
)

const (
	BalanceStatusActive   BalanceStatus = "active"
	BalanceStatusInactive BalanceStatus = "in-active"
)

func (b BalanceStatus) ToString() string {
	return string(b)
}
