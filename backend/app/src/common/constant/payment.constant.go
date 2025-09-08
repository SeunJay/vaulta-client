package constant

type SourceType string

const (
	SourceTypeBalance SourceType = "balance"
	SourceTypeDeposit SourceType = "deposit"
)

func (t SourceType) String() string {
	return string(t)
}

func (t SourceType) IsValid() bool {
	switch t {
	case SourceTypeDeposit,
		SourceTypeBalance:
		return true
	}
	return false
}
