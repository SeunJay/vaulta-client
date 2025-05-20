package core

import (
	"backend.app/src/dtos"
	"context"
	"fmt"
	"github.com/Vaulta-Inc/go-internals/common/constants"
	"github.com/Vaulta-Inc/go-internals/models"
	"github.com/Vaulta-Inc/go-internals/response"
)

// GetTransactionFee returns the total transaction fee for a currency based on a transaction type, and an optional amount value
func (c *Core) GetTransactionFee(ctx context.Context, data dtos.GetTransactionFeeDto) *response.Response {
	transactionFees, err := c.calculateTransactionFees(ctx, data.Currency, data.TransactionType, data.Amount, nil)
	if err != nil {
		return response.ServerError(err)
	}

	var totalFees float64

	for _, fee := range transactionFees {
		totalFees += fee.FeeAmount
	}

	return response.Success(constants.TransactionFeeSuccessfullyFetched, models.AmountFeeResponse{
		Amount:   data.Amount,
		Fee:      totalFees,
		ToDebit:  data.Amount + totalFees,
		ToCredit: data.Amount - totalFees,
	})
}

/*func (c *Core) CalculateTransactionFeesWale(ctx context.Context, currency constants.Currency, transactionType *constants.TransactionType, provider *constants.Provider, amount *float64) (models.AggregateFeesByTransactionType, error) {
	log.Printf("currency: %s", currency)

	filter := fmt.Sprintf("currency|eq|%s", currency)
	if transactionType != nil {
		log.Printf("transactionType: %s", *transactionType)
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
}*/

func (c *Core) calculateTransactionFees(ctx context.Context, currency constants.Currency, transactionType constants.TransactionType, amount float64, provider *constants.Provider) ([]*models.FeeStructure, error) {
	// build the filter object
	filter := fmt.Sprintf("currency|eq|%s transaction_type|eq|%s", currency, transactionType)
	if provider != nil {
		filter = fmt.Sprintf("%s provider|eq|%s", filter, *provider)
	}

	query := &models.APIPagingDto{
		Filter:    filter,
		Sort:      "sequence", // sort by sequence field
		Direction: "asc",      // sort in ascending order

	}

	fees, err := c.repo.GetAllFees(ctx, query)
	if err != nil {
		return nil, err
	}

	var feeStructures []*models.FeeStructure

	for _, fee := range fees.Fees {
		var feeAmount float64

		if fee.Fee != nil {
			feeAmount += *fee.Fee
		}

		if fee.Percentage != nil {
			feePercentage := *fee.Percentage
			feeAmount += amount * feePercentage / 100 // we assume that the percentage is passed as a percentage - e.g., 5 ==> 5%
		}
		if fee.Range != nil {
			for _, data := range fee.Range.Data {
				isWithinRange := amount >= data.Min && amount <= data.Max
				if isWithinRange {
					switch data.FeeType {
					case constants.FeeTypeFlat:
						feeAmount += data.Amount
					case constants.FeeTypePercentage:
						percent := amount * data.Amount / 100 // we assume that the percentage is passed as a percentage - e.g., 0.5 ==> 0.5%
						feeAmount += percent
					default:
						continue // we assume that the fee type is neither flat nor percentage, and we skip
					}
					break // we should not have more than one rangeData for the amount passed in
				}
			}
		}
		if feeAmount > fee.Cap && fee.Cap != 0 {
			feeAmount = fee.Cap
		}
		feeStructures = append(feeStructures, &models.FeeStructure{
			FeeAmount: feeAmount,
			TxnAmount: amount,
			Provider:  fee.Provider,
		})
	}

	return feeStructures, nil
}
