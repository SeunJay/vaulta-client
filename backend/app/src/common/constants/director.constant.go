package constants

type (
	DirectorStatus string
)

const (
	DirectorStatusInReview DirectorStatus = "in-review"
	DirectorStatusApproved DirectorStatus = "approved"
	DirectorStatusFlagged  DirectorStatus = "flagged"
	DirectorStatusDeclined DirectorStatus = "declined"
)

func (d DirectorStatus) String() string {
	return string(d)
}
