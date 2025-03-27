package constants

type (
	MetaMapStep   string
	MetaMapStatus string
)

const (
	MetaMapStatusVerified     MetaMapStatus = "verified"
	MetaMapStatusReviewNeeded MetaMapStatus = "reviewNeeded"
	MetaMapStatusRejected     MetaMapStatus = "rejected"

	MetaMapAmlWatchLists           MetaMapStep = "premium-aml-watchlists-search-validation"
	MetaMapStepAgeCheck            MetaMapStep = "age-check"
	MetaMapStepFaceMatch           MetaMapStep = "facematch"
	MetaMapStepAlterationDetection MetaMapStep = "alteration-detection"
)
