package core

import (
	"context"

	"github.com/Vaulta-Inc/go-internals/common/constants"
	"github.com/Vaulta-Inc/go-internals/common/helpers"
	"github.com/Vaulta-Inc/go-internals/response"

	"backend.app/src/common/constant"
	"backend.app/src/dtos"
)

// GetExchangeRatesAnalytics gets rates with weekly analytics
func (c *Core) GetExchangeRatesAnalytics(ctx context.Context, data *dtos.GetRatesAnalyticsDto) *response.Response {
	var rateAnalytics []*dtos.ExchangeRatesAnalytics
	if data.FromCurrency == data.ToCurrency {
		return response.Success(constant.RequestSuccessful, rateAnalytics)
	}

	rates, err := c.repo.GetExchangeRatesByInterval(ctx, helpers.Map{"from_currency": data.FromCurrency, "to_currency": data.ToCurrency}, data.DaysInterval)
	if err != nil {
		return response.ServerError(err)
	}

	for _, rate := range rates {
		// get day from data
		analytics := &dtos.ExchangeRatesAnalytics{
			Day:      rate.CreatedAt.Weekday().String(),
			Amount:   rate.MarketRate,
			Time:     helpers.FormatTime(rate.CreatedAt, "Africa/Lagos"),
			HasMinor: constants.Currency(rate.RateCurrency).HasMinor(),
		}

		rateAnalytics = append(rateAnalytics, analytics)
	}

	return response.Success(constant.RequestSuccessful, rateAnalytics)
}

// GetLatestRate gets the latest rate for a corridor
func (c *Core) GetLatestRate(ctx context.Context, data *dtos.GetRatesDto) *response.Response {
	if data.FromCurrency == data.ToCurrency {
		return response.Success(constant.RequestSuccessful, nil)
	}
	rate, err := c.repo.GetLatestExchangeRate(ctx, helpers.Map{"from_currency": data.FromCurrency, "to_currency": data.ToCurrency})
	if err != nil {
		return response.ServerError(err)
	}
	return response.Success(constant.RequestSuccessful, rate.MapSystemRate())
}
