package dtos

import (
	"github.com/Vaulta-Inc/go-internals/common/constants"
	"github.com/Vaulta-Inc/go-internals/objects"
)

type CurrencySetting struct {
	Name           string                    `json:"name"`
	Code           constants.Currency        `json:"code"`
	Providers      Providers                 `json:"providers"`
	Transactions   Transaction               `json:"transactions"`
	HasMinor       bool                      `json:"has_minor"`
	Countries      []objects.Country         `json:"countries"`
	Sign           constants.CurrencySign    `json:"sign"`
	Status         constants.CurrencyStatus  `json:"status"`
	PaymentMethods []constants.PaymentMethod `json:"payment_methods"`
}

type Country struct {
	Name   string            `json:"name"`
	Code   constants.Country `json:"code"`
	Prefix string            `json:"prefix"`
}
type Providers struct {
	DefaultInflow    constants.Provider   `json:"default_inflow"`
	DefaultOutflow   constants.Provider   `json:"default_outflow"`
	SupportedInflow  []constants.Provider `json:"supported_inflow"`
	SupportedOutflow []constants.Provider `json:"supported_outflow"`
}
type Transaction struct {
	AllowDeposit    bool    `json:"allow_deposit"`
	AllowPayout     bool    `json:"allow_payout"`
	MinPayoutAmount float64 `json:"min_payout_amount"`
	MaxPayoutAmount float64 `json:"max_payout_amount"`
}

type CurrencySettingDto struct {
	Name           string                    `json:"name"`
	Code           constants.Currency        `json:"code"`
	Transactions   Transaction               `json:"transactions"`
	HasMinor       bool                      `json:"has_minor"`
	Countries      []objects.Country         `json:"countries"`
	Sign           constants.CurrencySign    `json:"sign"`
	Status         constants.CurrencyStatus  `json:"status"`
	PaymentMethods []constants.PaymentMethod `json:"payment_methods"`
}

func (c CurrencySetting) MapToDto() CurrencySettingDto {
	return CurrencySettingDto{
		Name:           c.Name,
		Code:           c.Code,
		Transactions:   c.Transactions,
		HasMinor:       c.HasMinor,
		Countries:      c.Countries,
		Sign:           c.Sign,
		Status:         c.Status,
		PaymentMethods: c.PaymentMethods,
	}
}
