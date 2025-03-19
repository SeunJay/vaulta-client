package constants

type (
	UserStatus   string
	AdminStatus  string
	OwnerType    string
	Gender       string
	IdentityType string
)

const (
	UserStatusActive              UserStatus = "active"
	UserStatusInActive            UserStatus = "in-active"
	UserStatusDeactivated         UserStatus = "deactivated"
	UserStatusSuspended           UserStatus = "suspended"
	UserStatusPendingConfirmation UserStatus = "pending-confirmation"

	AdminStatusActive              AdminStatus = "active"
	AdminStatusInActive            AdminStatus = "in-active"
	AdminStatusDeactivated         AdminStatus = "deactivated"
	AdminStatusSuspended           AdminStatus = "suspended"
	AdminStatusPendingConfirmation AdminStatus = "pending-confirmation"

	OwnerTypeUser OwnerType = "user"

	GenderMale   Gender = "male"
	GenderFemale Gender = "female"

	IdentityTypeNIN            IdentityType = "nin"
	IdentityTypeBVN            IdentityType = "bvn"
	IdentityTypeIntlPassport   IdentityType = "intl-passport"
	IdentityTypeDriversLicense IdentityType = "drivers-license"
)

func (i IdentityType) ToString() string {
	return string(i)
}

func (i IdentityType) IsValid() bool {
	switch i {
	case IdentityTypeIntlPassport,
		IdentityTypeNIN,
		IdentityTypeBVN,
		IdentityTypeDriversLicense:
		return true
	}
	return false
}

func (g Gender) IsValid() bool {
	switch g {
	case GenderMale,
		GenderFemale:
		return true
	}
	return false
}
