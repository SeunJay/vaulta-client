package core

import (
	"context"
	"fmt"

	"backend.app/src/common/message"
	"backend.app/src/dtos"
	"github.com/Vaulta-Inc/go-internals/common/constants"
	"github.com/Vaulta-Inc/go-internals/models"
	"github.com/Vaulta-Inc/go-internals/response"
)

// GetTransactionFee returns the total transaction fee for a currency based on a transaction type, and an optional amount value
func (c *Core) GetTransactionFee(ctx context.Context, currency constants.Currency, transactionType constants.TransactionType, amount *float64) *response.Response {
	transactionFees, err := c.calculateTransactionFees(ctx, currency, &transactionType, nil, amount)
	if err != nil {
		return response.ServerError(err)
	}

	fees, ok := transactionFees[transactionType]
	if !ok {
		return response.ServerError(message.ErrTransactionFeeNotFound)
	}

	// aggregate all fees
	var totalFee dtos.TransactionFeeResponseDto
	for i := range fees {
		fee := fees[i]
		totalFee.Fee += fee.Flat + fee.Percentage + fee.Range
	}

	return response.Success(constants.TransactionFeeSuccessfullyFetched, totalFee)
}

func (c *Core) calculateTransactionFees(ctx context.Context, currency constants.Currency, transactionType *constants.TransactionType, provider *constants.Provider, amount *float64) (models.AggregateFeesByTransactionType, error) {
	filter := fmt.Sprintf("currency|eq|%s", currency)
	if transactionType != nil {
		filter = fmt.Sprintf("%s transaction_type|eq|%s", filter, *transactionType)
	}
	if provider != nil {
		filter = fmt.Sprintf("%s provider|eq|%s", filter, *provider)
	}

	query := &models.APIPagingDto{
		Filter: filter,
	}

	fees, err := c.repo.GetAllFees(ctx, query)
	if err != nil {
		return nil, err
	}
	aggregateFeesByProvider := models.AggregateFeesByProvider{}
	aggregateFeesByTransactionType := models.AggregateFeesByTransactionType{}
	for _, fee := range fees.Fees {
		var flat, percentage, range_ float64

		if fee.Fee != nil {
			flat = *fee.Fee
		}

		if amount != nil {
			amt := *amount
			if fee.Percentage != nil {
				feePercentage := *fee.Percentage
				percent := amt * feePercentage / 100 // we assume that the percentage is passed as a percentage - e.g., 5 ==> 5%
				percentage = percent
			}
			if fee.Range != nil {
				for _, data := range fee.Range.Data {
					isWithinRange := amt >= data.Min && amt <= data.Max
					if isWithinRange {
						switch data.FeeType {
						case constants.FeeTypeFlat:
							range_ = data.Amount
						case constants.FeeTypePercentage:
							percent := amt * data.Amount / 100 // we assume that the percentage is passed as a percentage - e.g., 0.5 ==> 0.5%
							range_ = percent
						default:
							continue // we assume that the fee type is either flat or percentage - if not, we skip
						}
						break // we should not have more than one rangeData for the amount passed in
					}
				}
			}
		}

		// check if fee cap is not exceeded
		if flat >= fee.Cap {
			flat = fee.Cap
		}
		if percentage >= fee.Cap {
			percentage = fee.Cap
		}
		if range_ >= fee.Cap {
			range_ = fee.Cap
		}

		aggregateFeesByProvider[fee.Provider] = models.FeeStructure{
			Flat:       flat,
			Percentage: percentage,
			Range:      range_,
		}
		aggregateFeesByTransactionType[fee.TransactionType] = aggregateFeesByProvider
	}

	return aggregateFeesByTransactionType, nil
}
