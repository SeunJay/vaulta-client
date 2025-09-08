package constant

type TransferSourceType string

const (
	TransferSourceTypeBalance TransferSourceType = "balance"
	TransferSourceTypeDeposit TransferSourceType = "deposit"
)

func (t TransferSourceType) String() string {
	return string(t)
}

func (t TransferSourceType) IsValid() bool {
	switch t {
	case TransferSourceTypeDeposit,
		TransferSourceTypeBalance:
		return true
	}
	return false
}
