package dtos

type ParamIdDto struct {
	Id string `json:"id" validate:"required,is_uuid"`
}

const (
	TIME_DATE_FORMAT = "2006-01-02"

	Prod  = "prod"
	Stg   = "stg"
	Dev   = "dev"
	Local = "local"
)

// var Status = struct {
// 	Active                string
// 	Inactive              string
// 	Deactivated           string
// 	New                   string
// 	Processed             string
// 	Expired               string
// 	PendingConfirmation   string
// 	PostNoDebit           string
// 	Failed                string
// 	Success               string
// 	Processing            string
// 	Claimed               string
// 	Posted                string
// 	Pending               string
// 	Reversed              string
// 	Approved              string
// 	Submitted             string
// 	NotPaid               string
// 	Paid                  string
// 	PartiallyPaid         string
// 	Completed             string
// 	Read                  string
// 	Applied               string
// 	Cancelled             string
// 	Won                   string
// 	Initialized           string
// 	UnderConsideration    string
// 	NotUnderConsideration string
// 	Shortlisted           string
// 	Awarded               string
// 	FundDisbursed         string
// 	Declined              string
// 	Sent                  string
// }{
// 	Active:                "active",
// 	Inactive:              "inactive",
// 	Deactivated:           "deactivated",
// 	New:                   "new",
// 	Processed:             "processed",
// 	Expired:               "expired",
// 	PendingConfirmation:   "pending-confirmation",
// 	PostNoDebit:           "pnd",
// 	Failed:                "failed",
// 	Success:               "success",
// 	Processing:            "processing",
// 	Claimed:               "claimed",
// 	Posted:                "posted",
// 	Pending:               "pending",
// 	Reversed:              "reversed",
// 	Approved:              "approved",
// 	Submitted:             "submitted",
// 	NotPaid:               "not-paid",
// 	Paid:                  "paid",
// 	PartiallyPaid:         "partially-paid",
// 	Completed:             "completed",
// 	Read:                  "read",
// 	Applied:               "applied",
// 	Cancelled:             "cancelled",
// 	Won:                   "won",
// 	Initialized:           "initialized",
// 	UnderConsideration:    "under-consideration",
// 	NotUnderConsideration: "under-consideration",
// 	Shortlisted:           "shortlisted",
// 	Awarded:               "awarded",
// 	FundDisbursed:         "fund-disbursed",
// 	Declined:              "declined",
// 	Sent:                  "sent",
// }
