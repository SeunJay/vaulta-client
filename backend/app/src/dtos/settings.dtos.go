package dtos

import "github.com/Vaulta-Inc/go-internals/common/constants"

type CurrencySetting struct {
	Name                      string                    `json:"name"`
	Code                      constants.Currency        `json:"code"`
	MinPayoutAmount           float64                   `json:"min_payout_amount"`
	MaxPayoutAmount           float64                   `json:"max_payout_amount"`
	DefaultInflowProvider     constants.Provider        `json:"-"`
	DefaultOutflowProvider    constants.Provider        `json:"-"`
	SupportedInflowProviders  []constants.Provider      `json:"-"`
	SupportedOutflowProviders []constants.Provider      `json:"-"`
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
