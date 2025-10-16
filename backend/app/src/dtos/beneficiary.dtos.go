package dtos

import (
	"strings"

	"backend.app/src/common/message"
	"github.com/Vaulta-Inc/go-internals/common/constants"
	"github.com/Vaulta-Inc/go-internals/common/helpers"
)

type CreateBeneficiaryDto struct {
	Currency      constants.Currency     `json:"currency" validate:"is_enum"`
	Country       constants.Country      `json:"country" validate:"is_enum"`
	AccountNumber string                 `json:"account_number" validate:"required_unless=PaymentMethod mobile-money,omitempty,min=2,max=30"`
	AccountName   string                 `json:"account_name" validate:"required_unless=PaymentMethod mobile-money,omitempty,min=2,max=200"`
	BankName      string                 `json:"bank_name" validate:"required_unless=PaymentMethod mobile-money,omitempty,min=2,max=120"`
	BankAddress   *string                `json:"bank_address" validate:"omitempty,lte=200"`
	AccountType   *constants.AccountType `json:"ach_account_type" validate:"omitempty,is_enum"`

	PaymentMethod constants.PaymentMethod `json:"payment_method" validate:"required,is_enum"`
	RoutingNumber *string                 `json:"routing_number" validate:"omitempty,min=2,max=20"`
	SwiftCode     *string                 `json:"swift_code" validate:"omitempty,min=2,max=20"`
	BankCode      *string                 `json:"bank_code" validate:"omitempty,len=6"`
	SortCode      *string                 `json:"sort_code" validate:"omitempty,len=6"`
	MomoProvider  *constants.MomoProvider `json:"momo_provider" validate:"required_if=PaymentMethod mobile-money,omitempty,is_enum"`
	MobileNumber  *string                 `json:"mobile_number" validate:"required_if=PaymentMethod mobile-money,omitempty,is_phone"`

	Address *string `json:"address" validate:"omitempty,min=2,max=150"`
	State   *string `json:"state" validate:"omitempty,min=2,max=100"`
	City    *string `json:"city" validate:"omitempty,min=2,max=100"`
	ZipCode *string `json:"zip_code" validate:"omitempty,min=2,max=10"`
	Email   *string `json:"email" validate:"omitempty,email"`
}

type UpdateBeneficiaryDto struct {
	Currency      *constants.Currency    `json:"currency" validate:",omitempty,is_enum"`
	Country       *constants.Country     `json:"country" validate:"omitempty,is_enum"`
	AccountNumber *string                `json:"account_number" validate:"omitempty,min=2,max=20"`
	AccountName   *string                `json:"account_name" validate:"omitempty,min=2,max=200"`
	BankName      *string                `json:"bank_name" validate:"omitempty,min=2,max=120"`
	BankAddress   *string                `json:"bank_address" validate:"omitempty,lte=200"`
	AccountType   *constants.AccountType `json:"ach_account_type" validate:"omitempty,is_enum"`

	PaymentMethod *constants.PaymentMethod `json:"payment_method" validate:"omitempty,is_enum"`
	RoutingNumber *string                  `json:"routing_number" validate:"omitempty,min=2,max=150"`
	SwiftCode     *string                  `json:"swift_code" validate:"omitempty,min=2,max=150"`
	BankCode      *string                  `json:"bank_code" validate:"omitempty,len=6"`
	SortCode      *string                  `json:"sort_code" validate:"omitempty,len=6"`

	Address *string `json:"address" validate:"omitempty,min=2,max=150"`
	State   *string `json:"state" validate:"omitempty,min=2,max=100"`
	City    *string `json:"city" validate:"omitempty,min=2,max=100"`
	ZipCode *string `json:"zip_code" validate:"omitempty,min=2,max=10"`
	Email   *string `json:"email" validate:"omitempty,email"`
}

type ValidateBeneficiaryDto struct {
	Currency      constants.Currency
	Country       constants.Country
	AccountNumber string
	AccountName   string
	BankAddress   *string
	AccountType   *constants.AccountType
	PaymentMethod constants.PaymentMethod
	RoutingNumber *string
	SwiftCode     *string
	BankCode      *string
	SortCode      *string
	Address       *string
	State         *string
	City          *string
	ZipCode       *string
	Email         *string
	MobileNumber  *string
	MomoProvider  *constants.MomoProvider
	BankName      string
	PhonePrefix   string
}

func (c *CreateBeneficiaryDto) IsUSD() bool {
	return false

}

// IsMomoOrBankAccount is used to validate mobile money or bank account method
func (c *ValidateBeneficiaryDto) IsMomoOrBankAccount() error {
	if !c.Country.IsXafXof(c.Currency) {
		return message.ErrInvalidCountry(c.Country.ToString())
	}

	if !c.Currency.IsXafXof() {
		return message.ErrInvalidCurrency(c.Currency.ToString())
	}
	var err error
	switch c.PaymentMethod {
	case constants.PaymentMethodMobileMoney:
		err = c.IsMoMo(c.PhonePrefix)
	case constants.PaymentMethodBankAccount:
		err = c.IsBankAccount()
	}
	return err
}

// IsBankAccount is used to validate bank transfer payment method
func (c *ValidateBeneficiaryDto) IsBankAccount() error {
	if len(strings.Split(c.AccountName, " ")) < 2 {
		return message.ErrInvalidAccountName(c.AccountName)
	}
	return nil
}

// IsMoMo is used to validate mobile money payment method
func (c *ValidateBeneficiaryDto) IsMoMo(prefix string) error {
	if c.MomoProvider == nil {
		return message.ErrMoMoProviderIsRequired
	}
	if c.MobileNumber == nil {
		return message.ErrMobileNumberRequired
	}
	// extract prefix from mobile number
	sentPrefix := helpers.PointerToString(c.MobileNumber)[:4]
	if prefix != sentPrefix {
		return message.ErrInvalidPhonePrefix(sentPrefix)
	}
	return nil
}

// IsLighting is used to validate lighting payment method
func (c *ValidateBeneficiaryDto) IsLighting() error {
	if c.Country.ToString() != constants.CountryZA.ToString() {
		return message.ErrInvalidCountry(c.Country.ToString())
	}
	if c.Currency != constants.CurrencyZAR {
		return message.ErrInvalidCurrency(c.Currency.ToString())
	}
	return nil
}

// IsACHOrWire is used to validate ach or wire inputs
func (c *ValidateBeneficiaryDto) IsACHOrWire() error {
	if c.Country.ToString() != constants.CountryUS.ToString() {
		return message.ErrInvalidCountry(c.Country.ToString())
	}
	if c.Currency != constants.CurrencyUSD {
		return message.ErrInvalidCurrency(c.Currency.ToString())
	}
	if c.Email == nil {
		return message.ErrBeneficiaryEmailRequired
	}
	if c.BankAddress == nil {
		return message.ErrBankAddressRequired
	}
	if !c.hasBeneficiaryAddress() {
		return message.ErrBeneficiaryAddressRequired
	}
	if c.RoutingNumber == nil {
		return message.ErrRoutingNumberRequired
	}
	if c.AccountType == nil && c.PaymentMethod.IsString() == constants.PaymentMethodACH.IsString() {
		return message.ErrACHAccountTypeRequired
	}
	// validate the account number
	if len(c.AccountNumber) < 10 || len(c.AccountNumber) > 12 {
		return message.ErrInvalidAccountNumber
	}
	// validate the routing number
	if len(*c.RoutingNumber) != 9 {
		return message.ErrInvalidRoutingNumber
	}
	return nil
}

// IsSwift is used to validate swift input
func (c *ValidateBeneficiaryDto) IsSwift() error {
	if !c.Currency.OnSwift() {
		return message.ErrInvalidCurrency(c.Currency.ToString())
	}
	if !c.Country.OnSwift() {
		return message.ErrInvalidCurrency(c.Country.ToString())
	}

	if c.Email == nil {
		return message.ErrBeneficiaryEmailRequired
	}
	if c.BankAddress == nil {
		return message.ErrBankAddressRequired
	}
	if !c.hasBeneficiaryAddress() {
		return message.ErrBeneficiaryAddressRequired
	}
	if c.SwiftCode == nil {
		return message.ErrSwiftCodeRequired
	}
	if c.RoutingNumber == nil {
		return message.ErrRoutingNumberRequired
	}
	// validate the IBAN
	// if !helpers.ValidateIban(c.AccountNumber) {
	// 	return message.ErrInvalidIBAN
	// }

	// validate the routing number
	if len(*c.RoutingNumber) != 9 {
		return message.ErrInvalidRoutingNumber
	}
	return nil
}

// IsNuban is used to validate NGN NUBAN number
func (c *ValidateBeneficiaryDto) IsNuban() error {
	if c.Country.ToString() != constants.CountryNG.ToString() {
		return message.ErrInvalidCountry(c.Country.ToString())
	}
	if c.Currency != constants.CurrencyNGN {
		return message.ErrInvalidCurrency(c.Currency.ToString())
	}
	if c.BankCode == nil {
		return message.ErrBankCodeRequired
	}
	// validate the account number
	if len(c.AccountNumber) != 10 {
		return message.ErrInvalidAccountNumber
	}
	return nil
}

// IsSepa is used to validate sepa inputs
func (c *ValidateBeneficiaryDto) IsSepa() error {
	if !c.Currency.OnSwift() {
		return message.ErrInvalidCurrency(c.Currency.ToString())
	}
	if !c.Country.OnSwift() {
		return message.ErrInvalidCurrency(c.Country.ToString())
	}
	if c.Email == nil {
		return message.ErrBeneficiaryEmailRequired
	}
	if c.BankAddress == nil {
		return message.ErrBankAddressRequired
	}
	if !c.hasBeneficiaryAddress() {
		return message.ErrBeneficiaryAddressRequired
	}
	if c.SwiftCode == nil {
		return message.ErrSwiftCodeRequired
	}

	// validate the IBAN
	// if !helpers.ValidateIban(c.AccountNumber) {
	// 	return message.ErrInvalidIBAN
	// }
	return nil
}

// IsSepa is used to validate sepa inputs
func (c *ValidateBeneficiaryDto) IsFasterPayment() error {
	if c.Country.ToString() != constants.CountryGB.ToString() {
		return message.ErrInvalidCountry(c.Country.ToString())
	}
	if c.Currency != constants.CurrencyGBP {
		return message.ErrInvalidCurrency(c.Currency.ToString())
	}
	if c.Email == nil {
		return message.ErrBeneficiaryEmailRequired
	}
	if c.BankAddress == nil {
		return message.ErrBankAddressRequired
	}
	if !c.hasBeneficiaryAddress() {
		return message.ErrBeneficiaryAddressRequired
	}
	if c.SortCode == nil {
		return message.ErrSortCodeRequired
	}

	if len(c.AccountNumber) < 10 || len(c.AccountNumber) > 12 {
		return message.ErrInvalidAccountNumber
	}
	return nil
}

// hasBeneficiaryAddress checks if the input has beneficiary address
func (c ValidateBeneficiaryDto) hasBeneficiaryAddress() bool {
	if c.Address == nil || c.State == nil || c.City == nil || c.ZipCode == nil {
		return false
	}

	return true
}
