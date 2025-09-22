package core

import (
	"context"
	"github.com/Vaulta-Inc/go-internals/services/converterservice"
	"math/big"

	"github.com/Vaulta-Inc/go-internals/common/constants"
	"github.com/Vaulta-Inc/go-internals/common/helpers"
	"github.com/Vaulta-Inc/go-internals/models"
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
			Amount:   rate.SystemRate,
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

func getTransactionFeesFromExchangeRate(amount *big.Float, amountCurrency constants.Currency, rate *models.SystemRate) *dtos.FeeWithCurrency {
	// if amount currency and fee currency are not same, convert amount
	amountConverted := convertAmountToFeeCurrency(rate, amount, constants.Currency(rate.FromCurrency), constants.Currency(rate.FeeCurrency))
	feeAmount := helpers.CreateNewBigFloat(0)

	if rate.Fee != nil {
		feeAmount = helpers.SumBigFloat(feeAmount, helpers.CreateNewBigFloat(*rate.Fee))
	}

	if rate.Percentage != nil {
		feePercentage := *rate.Percentage
		percentageAmount := helpers.MultiplyBigFloat(amountConverted, helpers.CreateNewBigFloat(feePercentage/100))
		// round off to 2 decimal places
		percentageAmount = helpers.CreateNewBigFloat(helpers.RoundToPrecision(helpers.ConvertBigFloatToFloat64(percentageAmount), 2))
		feeAmount = helpers.SumBigFloat(feeAmount, percentageAmount)
	}
	if rate.Range != nil {
		amountFloat64, _ := amount.Float64()
		for _, data := range rate.Range.Data {
			isWithinRange := amountFloat64 >= data.Min && amountFloat64 <= data.Max
			if isWithinRange {
				switch data.FeeType {
				case constants.FeeTypeFlat:
					rangeFlatAmount := helpers.SumBigFloat(feeAmount, helpers.CreateNewBigFloat(data.Amount))
					feeAmount = helpers.SumBigFloat(feeAmount, rangeFlatAmount)
				case constants.FeeTypePercentage:
					feePercentage := data.Amount / 100
					percentageAmount := helpers.MultiplyBigFloat(amount, helpers.CreateNewBigFloat(feePercentage))
					feeAmount = helpers.SumBigFloat(feeAmount, percentageAmount)
				}
				break // we should not have more than one rangeData for the amount passed in
			}
		}
	}

	if feeAmount.Cmp(helpers.CreateNewBigFloat(rate.FeeCap)) > 0 && rate.FeeCap != 0 {
		feeAmount = helpers.CreateNewBigFloat(rate.FeeCap)
	}

	conversionRateDto := &converterservice.ConversionRateDto{
		Currency: rate.RateCurrency,
		Rate:     rate.SystemRate,
	}
	feeAmount = converterservice.CalculateConversionAmount(conversionRateDto, feeAmount, constants.Currency(rate.FeeCurrency), amountCurrency)

	return &dtos.FeeWithCurrency{
		Fee:      feeAmount,
		Currency: amountCurrency,
	}
}

func convertAmountToFeeCurrency(rate *models.SystemRate, fromAmount *big.Float, amountCurrency, feeCurrency constants.Currency) *big.Float {
	var toAmount = helpers.CreateNewBigFloat(0)
	exchangeRate := helpers.CreateNewBigFloat(rate.SystemRate)
	if amountCurrency == feeCurrency {
		return fromAmount
	}
	// create toAmount based on exchange rate
	if amountCurrency.ToString() == rate.RateCurrency && amountCurrency.ToString() != rate.FeeCurrency {
		toAmount = helpers.DivideBigFloat(fromAmount, exchangeRate)
	}

	if feeCurrency.ToString() == rate.RateCurrency && feeCurrency.ToString() == rate.FeeCurrency {
		toAmount = helpers.MultiplyBigFloat(fromAmount, exchangeRate)
	}
	return toAmount
}
