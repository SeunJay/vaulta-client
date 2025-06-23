package constant

type TransferType string

const (
	TransferTypeBalance TransferType = "balance"
	TransferTypeDeposit TransferType = "deposit"
)

func (t TransferType) String() string {
	return string(t)
}

func (t TransferType) IsValid() bool {
	switch t {
	case TransferTypeDeposit,
		TransferTypeBalance:
		return true
	}
	return false
}
