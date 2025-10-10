package dtos

import "github.com/Vaulta-Inc/go-internals/common/constants"

type CurrencySetting struct {
	Name                      string                    `json:"name"`
	Code                      constants.Currency        `json:"code"`
	MinPayoutAmount           float64                   `json:"min_payout_amount"`
	MaxPayoutAmount           float64                   `json:"max_payout_amount"`
	DefaultInflowProvider     constants.Provider        `json:"default_inflow_provider"`
	DefaultOutflowProvider    constants.Provider        `json:"default_outflow_provider"`
	SupportedInflowProviders  []constants.Provider      `json:"supported_inflow_providers"`
	SupportedOutflowProviders []constants.Provider      `json:"supported_outflow_providers"`
	HasMinor                  bool                      `json:"has_minor"`
	Countries                 []constants.Country       `json:"countries"`
	Sign                      constants.CurrencySign    `json:"sign"`
	Status                    constants.CurrencyStatus  `json:"status"`
	PaymentMethods            []constants.PaymentMethod `json:"payment_methods"`
}

type CurrencySettingDto struct {
	Name            string                    `json:"name"`
	Code            constants.Currency        `json:"code"`
	MinPayoutAmount float64                   `json:"min_payout_amount"`
	MaxPayoutAmount float64                   `json:"max_payout_amount"`
	HasMinor        bool                      `json:"has_minor"`
	Countries       []constants.Country       `json:"countries"`
	Sign            constants.CurrencySign    `json:"sign"`
	Status          constants.CurrencyStatus  `json:"status"`
	PaymentMethods  []constants.PaymentMethod `json:"payment_methods"`
}

func (c CurrencySetting) MapToDto() CurrencySettingDto {
	return CurrencySettingDto{
		Name:            c.Name,
		Code:            c.Code,
		MinPayoutAmount: c.MinPayoutAmount,
		MaxPayoutAmount: c.MaxPayoutAmount,
		HasMinor:        c.HasMinor,
		Countries:       c.Countries,
		Sign:            c.Sign,
		Status:          c.Status,
		PaymentMethods:  c.PaymentMethods,
	}
}
