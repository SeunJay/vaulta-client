package dtos

// MetaMapBiometricsVerificationDto the data object sent by meta-map for
// biometrics verifications.
type MetaMapBiometricsVerificationDto struct {
	Id                              string                   `json:"id"`
	WorkflowProcessInstanceId       string                   `json:"workflowProcessInstanceId"`
	Expired                         bool                     `json:"expired"`
	MasJobToBePostpone              bool                     `json:"masJobToBePostpone"`
	Flow                            IdStatusDto              `json:"flow"`
	Identity                        IdStatusDto              `json:"identity"`
	IsIncodeOcrEnabled              bool                     `json:"isIncodeOcrEnabled"`
	IsIncodeAdEnabled               bool                     `json:"isIncodeAdEnabled"`
	IsIncodePrechecksEnabled        bool                     `json:"isIncodePrechecksEnabled"`
	IsIncodePassiveLivenessEnabled  bool                     `json:"isIncodePassiveLivenessEnabled"`
	IsIncodeFacematchEnabled        bool                     `json:"isIncodeFacematchEnabled"`
	IsIncodeTemplateMatchingEnabled bool                     `json:"isIncodeTemplateMatchingEnabled"`
	Documents                       MetaMapDocument          `json:"documents"`
	DeviceFingerprint               MetaMapDeviceFingerprint `json:"deviceFingerprint"`
	BusinessId                      string                   `json:"business_id"`
}

// IdStatusDto the meta map id and name data transfer object
type IdStatusDto struct {
	Id   string `json:"id"`
	Name string `json:"name"`
}

// MetaMapStep the meta map step object
type MetaMapStep struct {
	Status   int              `json:"status"`
	CacheHit bool             `json:"cacheHit"`
	Id       string           `json:"id"`
	Error    MetaMapStepError `json:"error,omitempty"`
	Data     MetaMapStepData  `json:"data,omitempty"`
}

// MetaMapError the meta map error object
type MetaMapStepError struct {
	Type    string `json:"type"`
	Code    string `json:"code"`
	Message string `json:"message"`
}

// MetaMapDocument the meta map document object
type MetaMapDocument struct {
	Country string        `json:"country"`
	Region  string        `json:"region"`
	Type    string        `json:"type"`
	Steps   []MetaMapStep `json:"steps"`
	Fields  MetaMapFields `json:"fields"`
}

// MetaMapFields the meta map verification fields
type MetaMapFields struct {
	DateOfBirth    FieldValue `json:"dateOfBirth"`
	DocumentNumber FieldValue `json:"documentNumber"`
	DocumentType   FieldValue `json:"documentType"`
	EmissionDate   FieldValue `json:"emissionDate"`
	ExpirationDate FieldValue `json:"expirationDate"`
	Fullname       FieldValue `json:"fullName"`
	IssueCountry   FieldValue `json:"issueCountry"`
	Nationality    FieldValue `json:"nationality"`
	PersonalNumber FieldValue `json:"personalNumber"`
	Sex            FieldValue `json:"sex"`
}

// FieldValue the field value object
type FieldValue struct {
	Value string `json:"value"`
}

// MetaMapStepData the meta map step data object
type MetaMapStepData struct {
	Score               int    `json:"score"`
	AgeFromSelfie       string `json:"ageFromSelfie"`
	SelfiePhotoUrl      string `json:"selfiePhotoUrl"`
	NameSearched        string `json:"nameSearched"`
	ProfileUrl          string `json:"profileUrl"`
	SearchedOn          string `json:"searchedOn"`
	SearchId            string `json:"searchedId"`
	OriginalMatchStatus string `json:"originalMatchStatus"`
	Age                 int    `json:"age"`
	AgeThreshold        int    `json:"ageThreshold"`
	Underage            bool   `json:"underage"`
}

// MetaMapDeviceFingerprint the meta map device fingerprint data object
type MetaMapDeviceFingerprint struct {
	Ip      string            `json:"ip"`
	Browser MetaMapDeviceInfo `json:"browser"`
	Engine  MetaMapDeviceInfo `json:"engine"`
	Os      MetaMapDeviceInfo `json:"os"`
	Device  MetaMapDeviceInfo `json:"device"`
	App     MetaMapDeviceInfo `json:"app"`
}

// MetaMapDeviceInfo the meta map device info object
type MetaMapDeviceInfo struct {
	Name     string
	Version  string
	Vendor   string
	Platform string
}
