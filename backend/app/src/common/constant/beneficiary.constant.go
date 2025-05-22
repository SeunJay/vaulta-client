package constant

type BeneficiaryStatus string

const (
	BeneficiaryStatusActive   BeneficiaryStatus = "active"
	BeneficiaryStatusInActive BeneficiaryStatus = "in-active"
)

func (b BeneficiaryStatus) ToString() string {
	return string(b)
}
