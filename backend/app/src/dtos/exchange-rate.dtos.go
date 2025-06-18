package dtos

import (
	"github.com/google/uuid"

	"github.com/Vaulta-Inc/go-internals/common/constants"
)

// GetRatesAnalyticsDto data object used to fetch rates with analytics
type GetRatesAnalyticsDto struct {
	FromCurrency constants.Currency `json:"from_currency" validate:"required,is_enum"`
	ToCurrency   constants.Currency `json:"to_currency" validate:"required,is_enum"`
	DaysInterval int                `json:"days_interval" validate:"required,gt=0"`
}

type GetRatesDto struct {
	FromCurrency constants.Currency `json:"from_currency" validate:"required,is_enum"`
	ToCurrency   constants.Currency `json:"to_currency" validate:"required,is_enum"`
}

type ExchangeRatesAnalytics struct {
	Day      string  `json:"day"`
	Amount   float64 `json:"amount"`
	Time     string  `json:"time"`
	HasMinor bool    `json:"has_minor"`
}

type ExchangeRateLockResponseDto struct {
	Id uuid.UUID `json:"id"`
}
