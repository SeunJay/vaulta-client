package constant

type (
	BusinessType             string
	BusinessStatus           string
	BusinessRegistrationType string
	SourceOfFunds            string
	KYBDecision              string
	BiometricsUserStatus     string
	Title                    string
	Turnover                 string
	NumOfTransactions        string
)

const (
	BusinessTypeFintech            BusinessType = "fintech"
	BusinessTypeAgriculture        BusinessType = "agriculture"
	BusinessTypeEducation          BusinessType = "education"
	BusinessTypeShipping           BusinessType = "shipping"
	BusinessTypeManufacturing      BusinessType = "manufacturing"
	BusinessTypeRealEstate         BusinessType = "real-estate"
	BusinessTypeTelecommunications BusinessType = "telecommunications"
	BusinessTypeHospitality        BusinessType = "hospitality"
	BusinessTypeTransportation     BusinessType = "transportation"
	BusinessTypeLogistics          BusinessType = "logistics"
	BusinessTypeEnergy             BusinessType = "energy"
	BusinessTypeMining             BusinessType = "mining"
	BusinessTypeLegalServices      BusinessType = "legal-services"
	BusinessTypeAccountingServices BusinessType = "accounting-services"
	BusinessTypeConsultingServices BusinessType = "consulting-services"
	BusinessTypeMedia              BusinessType = "media"
	BusinessTypeEntertainment      BusinessType = "entertainment"
	BusinessTypeGaming             BusinessType = "gaming"
	BusinessTypeGambling           BusinessType = "gambling"
	BusinessTypeJewelry            BusinessType = "jewelry"
	BusinessTypeArt                BusinessType = "art"
	BusinessTypeNGO                BusinessType = "ngo"
	BusinessTypeHoldingCompany     BusinessType = "holding-company"
	BusinessTypeTrusts             BusinessType = "trusts"
	BusinessTypeOthers             BusinessType = "others"

	BusinessStatusActive              BusinessStatus = "active"
	BusinessStatusUnderReview         BusinessStatus = "under-review"
	BusinessStatusNew                 BusinessStatus = "new"
	BusinessStatusUndergoingKYB       BusinessStatus = "undergoing-kyb"
	BusinessStatusInvited             BusinessStatus = "invited"
	BusinessStatusOnboraded           BusinessStatus = "onboarded"
	BusinessStatusFlagged             BusinessStatus = "flagged"
	BusinessStatusInactive            BusinessStatus = "inactive"
	BusinessStatusPendingConfirmation BusinessStatus = "pending-confirmation"
	BusinessStatusDeactivated         BusinessStatus = "deactivated"

	BusinessRegistrationTypeSoleProprietorship      BusinessRegistrationType = "sole-proprietorship"
	BusinessRegistrationTypePartnership             BusinessRegistrationType = "partnership"
	BusinessRegistrationTypeLimitedPartnership      BusinessRegistrationType = "limited-partnership"
	BusinessRegistrationTypeLimitedLiabilityCompany BusinessRegistrationType = "limited-liability-company"
	BusinessRegistrationTypeNonProfitOrganisation   BusinessRegistrationType = "non-profit-organisation"
	BusinessRegistrationTypeCooperative             BusinessRegistrationType = "cooperative"
	BusinessRegistrationTypeTrust                   BusinessRegistrationType = "trust"
	BusinessRegistrationTypeFoundation              BusinessRegistrationType = "foundation"

	SourceOfFundsPersonal SourceOfFunds = "personal"
	SourceOfFundsBusiness SourceOfFunds = "business"

	KYBDecisionSubmitted           KYBDecision = "submitted"
	KYBDecisionLinkSent            KYBDecision = "link-sent"
	KYBDecisionVerificationStarted KYBDecision = "verification-started"
	KYBDecisionReSubmitted         KYBDecision = "re-submitted"
	KYBDecisionApproved            KYBDecision = "approved"
	KYBDecisionDisputed            KYBDecision = "disputed"
	KYBDecisionRejected            KYBDecision = "rejected"
	KYBDecisionReviewNeeded        KYBDecision = "review-needed"

	BiometricsUserStatusLinkSent BiometricsUserStatus = "link-sent"
	BiometricsUserStatusRejected BiometricsUserStatus = "rejected"
	BiometricsUserStatusFlagged  BiometricsUserStatus = "approved"

	TitleMr     Title = "mr"
	TitleMrs    Title = "mrs"
	TitleDr     Title = "dr"
	TitleEngr   Title = "engr"
	TitleAlhaji Title = "alhaji"
	TitleAlhaja Title = "alhaja"
	TitlePastor Title = "pastor"

	Turnover0To49       Turnover = "0 - $49k"
	Turnover50To99      Turnover = "$50k - $99k"
	Turnover100To249    Turnover = "$100k - $249k"
	Turnover250To499    Turnover = "$250k - $499k"
	Turnover500To999    Turnover = "$500k - $999k"
	Turnover1mTo10m     Turnover = "$1m - $10m"
	TurnoverMoreThan10m Turnover = "more than $10m"

	NumOfTransactionsLessThan10 NumOfTransactions = "less than 10"
	NumOfTransactions11To25     NumOfTransactions = "11-25"
	NumOfTransactions26To50     NumOfTransactions = "26-50"
	NumOfTransactions51To75     NumOfTransactions = "51-75"
	NumOfTransactions76To100    NumOfTransactions = "76-100"
)

func (n NumOfTransactions) ToString() string {
	return string(n)
}

func (t Turnover) ToString() string {
	return string(t)
}

func (t Title) ToString() string {
	return string(t)
}

func (t BiometricsUserStatus) ToString() string {
	return string(t)
}

func (b KYBDecision) ToString() string {
	return string(b)
}

func (b SourceOfFunds) ToString() string {
	return string(b)
}

func (b BusinessRegistrationType) ToString() string {
	return string(b)
}

func (b BusinessType) ToString() string {
	return string(b)
}

func (b BusinessStatus) ToString() string {
	return string(b)
}
func (b KYBDecision) IsValid() bool {
	switch b {
	case KYBDecisionDisputed,
		KYBDecisionRejected:
		return true

	}
	return false
}

func (t Title) IsValid() bool {
	switch t {
	case TitleMr,
		TitleAlhaji,
		TitleAlhaja,
		TitleDr,
		TitleEngr,
		TitlePastor,
		TitleMrs:
		return true
	}
	return false
}

func (t Turnover) IsValid() bool {
	switch t {
	case Turnover0To49,
		Turnover100To249,
		Turnover250To499,
		Turnover500To999,
		Turnover1mTo10m,
		TurnoverMoreThan10m,
		Turnover50To99:
		return true
	}
	return false
}

func (n NumOfTransactions) IsValid() bool {
	switch n {
	case NumOfTransactionsLessThan10,
		NumOfTransactions26To50,
		NumOfTransactions51To75,
		NumOfTransactions76To100,
		NumOfTransactions11To25:
		return true
	}
	return false
}

func (b SourceOfFunds) IsValid() bool {
	switch b {
	case SourceOfFundsPersonal,
		SourceOfFundsBusiness:
		return true
	}
	return false
}

func (b BusinessRegistrationType) IsValid() bool {
	switch b {
	case BusinessRegistrationTypeSoleProprietorship,
		BusinessRegistrationTypeLimitedPartnership,
		BusinessRegistrationTypeLimitedLiabilityCompany,
		BusinessRegistrationTypeNonProfitOrganisation,
		BusinessRegistrationTypeCooperative,
		BusinessRegistrationTypeTrust,
		BusinessRegistrationTypeFoundation,
		BusinessRegistrationTypePartnership:
		return true
	}
	return false
}

// validates permissions slug
func (b BusinessType) IsValid() bool {
	switch b {
	case
		BusinessTypeFintech,
		BusinessTypeAgriculture,
		BusinessTypeEducation,
		BusinessTypeManufacturing,
		BusinessTypeRealEstate,
		BusinessTypeTelecommunications,
		BusinessTypeHospitality,
		BusinessTypeTransportation,
		BusinessTypeLogistics,
		BusinessTypeEnergy,
		BusinessTypeMining,
		BusinessTypeLegalServices,
		BusinessTypeConsultingServices,
		BusinessTypeMedia,
		BusinessTypeEntertainment,
		BusinessTypeGaming,
		BusinessTypeGambling,
		BusinessTypeJewelry,
		BusinessTypeArt,
		BusinessTypeNGO,
		BusinessTypeHoldingCompany,
		BusinessTypeTrusts,
		BusinessTypeOthers,
		BusinessTypeShipping:
		return true
	}
	return false
}
