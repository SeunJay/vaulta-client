package dtos

// MetaMapVerificationDto the meta map verification data object
type MetaMapVerificationDto struct {
	EventName         string                   `json:"eventName,omitempty"`
	FlowId            string                   `json:"flowId,omitempty"`
	Resource          string                   `json:"resource,omitempty,omitempty"`
	DeviceFingerPrint MetaMapDeviceFingerprint `json:"deviceFingerprint,omitempty"`
	IdentityStatus    string                   `json:"identityStatus,omitempty"`
	Status            string                   `json:"status,omitempty"`
	Step              MetaMapStep              `json:"step,omitempty"`
	MatiDashboardUrl  string                   `json:"matiDashboardUrl,omitempty"`
	Metadata          MetaMapMetadata          `json:"metadata,omitempty,omitempty"`
}

// MetaMapBiometricsVerificationDto the data object sent by meta-map for
// biometrics verifications.
type MetaMapBiometricsVerificationDto struct {
	Id                              string                   `json:"id,omitempty"`
	WorkflowProcessInstanceId       string                   `json:"workflowProcessInstanceId,omitempty"`
	Expired                         bool                     `json:"expired,omitempty"`
	MasJobToBePostpone              bool                     `json:"masJobToBePostpone,omitempty"`
	Flow                            IdStatusDto              `json:"flow,omitempty"`
	Identity                        IdStatusDto              `json:"identity,omitempty"`
	IsIncodeOcrEnabled              bool                     `json:"isIncodeOcrEnabled,omitempty"`
	IsIncodeAdEnabled               bool                     `json:"isIncodeAdEnabled,omitempty"`
	IsIncodePrechecksEnabled        bool                     `json:"isIncodePrechecksEnabled,omitempty"`
	IsIncodePassiveLivenessEnabled  bool                     `json:"isIncodePassiveLivenessEnabled,omitempty"`
	IsIncodeFacematchEnabled        bool                     `json:"isIncodeFacematchEnabled,omitempty"`
	IsIncodeTemplateMatchingEnabled bool                     `json:"isIncodeTemplateMatchingEnabled,omitempty"`
	Documents                       MetaMapDocument          `json:"documents,omitempty"`
	DeviceFingerprint               MetaMapDeviceFingerprint `json:"deviceFingerprint,omitempty"`
	Metadata                        MetaMapMetadata          `json:"metadata,omitempty,omitempty"`
}

// MetaMapMetadata used to transfer the meta map meta data
type MetaMapMetadata struct {
	ObjectRef string `json:"object_ref,omitempty"`
	ObjectId  string `json:"object_id,omitempty"`
}

// IdStatusDto the meta map id and name data transfer object
type IdStatusDto struct {
	Id     string `json:"id,omitempty"`
	Name   string `json:"name,omitempty"`
	Status string `json:"status,omitempty"`
}

// MetaMapStep the meta map step object
type MetaMapStep struct {
	Status       int               `json:"status,omitempty"`
	CacheHit     bool              `json:"cacheHit,omitempty"`
	Id           string            `json:"id,omitempty"`
	Error        MetaMapStepError  `json:"error,omitempty"`
	Data         []MetaMapStepData `json:"data,omitempty"`
	DocumentType string            `json:"documentType,omitempty"`
}

// MetaMapError the meta map error object
type MetaMapStepError struct {
	Type    string `json:"type,omitempty"`
	Code    string `json:"code,omitempty"`
	Message string `json:"message,omitempty"`
}

// MetaMapDocument the meta map document object
type MetaMapDocument struct {
	Country string        `json:"country,omitempty"`
	Region  string        `json:"region,omitempty"`
	Type    string        `json:"type,omitempty"`
	Steps   []MetaMapStep `json:"steps,omitempty"`
	Fields  MetaMapFields `json:"fields,omitempty"`
}

// MetaMapFields the meta map verification fields
type MetaMapFields struct {
	DateOfBirth    FieldValue `json:"dateOfBirth,omitempty"`
	DocumentNumber FieldValue `json:"documentNumber,omitempty"`
	DocumentType   FieldValue `json:"documentType,omitempty"`
	EmissionDate   FieldValue `json:"emissionDate,omitempty"`
	ExpirationDate FieldValue `json:"expirationDate,omitempty"`
	Fullname       FieldValue `json:"fullName,omitempty"`
	IssueCountry   FieldValue `json:"issueCountry,omitempty"`
	Nationality    FieldValue `json:"nationality,omitempty"`
	PersonalNumber FieldValue `json:"personalNumber,omitempty"`
	Sex            FieldValue `json:"sex,omitempty"`
}

// FieldValue the field value object
type FieldValue struct {
	Value string `json:"value,omitempty"`
}

// MetaMapStepData the meta map step data object
type MetaMapStepData struct {
	Score               int                `json:"score,omitempty"`
	AgeFromSelfie       string             `json:"ageFromSelfie,omitempty"`
	SelfiePhotoUrl      string             `json:"selfiePhotoUrl,omitempty"`
	NameSearched        string             `json:"nameSearched,omitempty"`
	ProfileUrl          string             `json:"profileUrl,omitempty"`
	SearchedOn          string             `json:"searchedOn,omitempty"`
	SearchId            string             `json:"searchedId,omitempty"`
	OriginalMatchStatus string             `json:"originalMatchStatus,omitempty"`
	Age                 int                `json:"age,omitempty"`
	AgeThreshold        int                `json:"ageThreshold,omitempty"`
	Underage            bool               `json:"underage,omitempty"`
	SearchParams        MetaMapSearchParam `json:"searchParams,omitempty"`
}

type MetaMapSearchParam struct {
	DocumentNumber string `json:"documentNumber,omitempty"`
	FullName       string `json:"fullName,omitempty"`
	DateOfBirth    string `json:"dateOfBirth,omitempty"`
}

// MetaMapDeviceFingerprint the meta map device fingerprint data object
type MetaMapDeviceFingerprint struct {
	Ip      string            `json:"ip,omitempty"`
	Browser MetaMapDeviceInfo `json:"browser,omitempty"`
	Engine  MetaMapDeviceInfo `json:"engine,omitempty"`
	Os      MetaMapDeviceInfo `json:"os,omitempty"`
	Device  MetaMapDeviceInfo `json:"device,omitempty"`
	App     MetaMapDeviceInfo `json:"app,omitempty"`
	Ua      string            `json:"ua,omitempty"`
	Origin  string            `json:"origin"`
}

// MetaMapDeviceInfo the meta map device info object
type MetaMapDeviceInfo struct {
	Name     string `json:"name,omitempty"`
	Version  string `json:"version,omitempty"`
	Vendor   string `json:"vendor,omitempty"`
	Platform string `json:"platform,omitempty"`
}

// MetaMapCompanyInfo the meta map company info data object
type MetaMapCompanyInfo struct {
	Data     *MetaMapCompanyData `json:"data"`
	Error    *MetaMapStepError   `json:"error,omitempty"`
	MetaData IncMetaData         `json:"metadata"`
}

type IncMetaData struct {
	Entity string `json:"entity"`
	Id     string `json:"id"`
}

type DirectorMetaData struct {
	DirectorId string `json:"director_id"`
}

// MetaMapCompanyInfo the meta map company data object
type MetaMapCompanyData struct {
	Id               string `json:"id,omitempty"`
	Type             string `json:"type,omitempty"`
	CompanyName      string `json:"companyName"`
	CompanyAddress   string `json:"companyAddress"`
	CompanyEmail     string `json:"companyEmail"`
	CacNumber        string `json:"cacNumber"`
	Status           string `json:"status"`
	RegistrationDate string `json:"registrationDate"`
}
type MetaMapBvnVerificationDto struct {
	Data     *MetaMapBvnVerificationData `json:"data,omitempty"`
	Error    *MetaMapStepError           `json:"error,omitempty"`
	MetaData *DirectorMetaData           `json:"metadata"`
}
type MetaMapBvnVerificationData struct {
	Bvn         string `json:"bvn"`
	FirstName   string `json:"firstName"`
	LastName    string `json:"lastName"`
	Gender      string `json:"gender"`
	DateOfBirth string `json:"dateOfBirth"`
}
