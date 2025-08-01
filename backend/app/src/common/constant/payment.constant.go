package constant

type TransferFundingSourceType string

const (
	TransferFundingSourceTypeBalance TransferFundingSourceType = "balance"
	TransferFundingSourceTypeDeposit TransferFundingSourceType = "deposit"
)

func (t TransferFundingSourceType) String() string {
	return string(t)
}

func (t TransferFundingSourceType) IsValid() bool {
	switch t {
	case TransferFundingSourceTypeDeposit,
		TransferFundingSourceTypeBalance:
		return true
	}
	return false
}
