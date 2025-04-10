package constant

type (
	BusinessType             string
	BusinessStatus           string
	BusinessRegistrationType string
	SourceOfFunds            string
	KYBDecision              string
)

const (
	BusinessTypeFintech            BusinessType = "fintech"
	BusinessTypeAgriculture        BusinessType = "agriculture"
	BusinessTypeEducation          BusinessType = "eductaion"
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
	BusinessStatusNew                 BusinessStatus = "new"
	BusinessStatusInvited             BusinessStatus = "invited"
	BusinessStatusOnboarded           BusinessStatus = "onboarded"
	BusinessStatusFlagged             BusinessStatus = "flagged"
	BusinessStatusInactive            BusinessStatus = "inactive"
	BusinessStatusPendingConfirmation BusinessStatus = "pending-confirmation"
	BusinessStatusDeactivated         BusinessStatus = "deactivated"

	BusinessRegistrationTypeSoleProprietorship          BusinessRegistrationType = "sole-proprietorship"
	BusinessRegistrationTypePartnership                 BusinessRegistrationType = "partnership"
	BusinessRegistrationTypeLimitedPartnership          BusinessRegistrationType = "limited-partnership"
	BusinessRegistrationTypeLimitedLiabilityPartnership BusinessRegistrationType = "limited-liability-partnership"
	BusinessRegistrationTypeNonProfitOrganisation       BusinessRegistrationType = "non-profit-organisation"
	BusinessRegistrationTypeCooperative                 BusinessRegistrationType = "cooperative"
	BusinessRegistrationTypeTrust                       BusinessRegistrationType = "trust"
	BusinessRegistrationTypeFoundation                  BusinessRegistrationType = "foundation"

	SourceOfFundsPresonal SourceOfFunds = "personal"
	SourceOfFundsBusiness SourceOfFunds = "business"

	KYBDecisionSubmitted    KYBDecision = "submitted"
	KYBDecisionReSubmitted  KYBDecision = "re-submitted"
	KYBDecisionApproved     KYBDecision = "approved"
	KYBDecisionDisputed     KYBDecision = "disputed"
	KYBDecisionDeclined     KYBDecision = "declined"
	KYBDecisionRejected     KYBDecision = "rejected"
	KYBDecisionReviewNeeded KYBDecision = "review-needed"
)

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
		KYBDecisionDeclined:
	}
	return false
}

func (b SourceOfFunds) IsValid() bool {
	switch b {
	case SourceOfFundsPresonal,
		SourceOfFundsBusiness:
		return true
	}
	return false
}

func (b BusinessRegistrationType) IsValid() bool {
	switch b {
	case BusinessRegistrationTypeSoleProprietorship,
		BusinessRegistrationTypeLimitedPartnership,
		BusinessRegistrationTypeLimitedLiabilityPartnership,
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
