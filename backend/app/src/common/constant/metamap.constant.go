package constant

type (
	MetaMapStep   string
	MetaMapStatus string
	MetaMapEvent  string
)

const (
	MetaMapStatusVerified     MetaMapStatus = "verified"
	MetaMapStatusReviewNeeded MetaMapStatus = "reviewNeeded"
	MetaMapStatusRejected     MetaMapStatus = "rejected"

	MetaMapAmlWatchLists           MetaMapStep = "premium-aml-watchlists-search-validation"
	MetaMapStepAgeCheck            MetaMapStep = "age-check"
	MetaMapStepFaceMatch           MetaMapStep = "facematch"
	MetaMapStepAlterationDetection MetaMapStep = "alteration-detection"

	MetaMapEventStepCompleted              MetaMapEvent = "step_completed"
	MetaMapEventVerificationInputCompleted MetaMapEvent = "verification_inputs_completed"
	MetaMapEventVerificationCompleted      MetaMapEvent = "verification_completed"
	MetaMapEventVerificationExpired        MetaMapEvent = "verification_expired"
)

// String converts MetaMapStep enum to string
func (m MetaMapStep) String() string {
	return string(m)
}

// String converts MetaMapStatus enum to string
func (m MetaMapStatus) String() string {
	return string(m)
}

// String converts MetaMapEvent enum to string
func (m MetaMapEvent) String() string {
	return string(m)
}
