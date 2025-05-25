package core

import (
	"context"

	"backend.app/src/dtos"
	"github.com/Vaulta-Inc/go-internals/common/constants"
	"github.com/Vaulta-Inc/go-internals/common/helpers"
	"github.com/Vaulta-Inc/go-internals/models"
	"github.com/Vaulta-Inc/go-internals/response"
)

// GetTransactionFee returns the total transaction fee for a currency based on a transaction type, and an optional amount value
func (c *Core) GetTransactionFee(ctx context.Context, data *dtos.GetTransactionFeeDto) *response.Response {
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

func (c *Core) calculateTransactionFees(ctx context.Context, currency constants.Currency, transactionType constants.TransactionType, amount float64, provider *constants.Provider) ([]*models.FeeStructure, error) {
	query := helpers.Map{"currency": currency, "transaction_type": transactionType}
	if provider != nil {
		query["provider"] = *provider
	}
	fees, err := c.repo.GetMultipleFees(ctx, query)
	if err != nil {
		return nil, err
	}

	var feeStructures []*models.FeeStructure

	for _, fee := range fees {
		if fee.Status != constants.FeeStatusActive.String() {
			continue
		}
		var feeAmount float64

		if fee.Fee != nil {
			feeAmount += *fee.Fee
		}

		if fee.Percentage != nil {
			feePercentage := *fee.Percentage
			feeAmount += (feePercentage / 100) * amount
		}
		if fee.Range != nil {
			for _, data := range fee.Range.Data {
				isWithinRange := amount >= data.Min && amount <= data.Max
				if isWithinRange {
					switch data.FeeType {
					case constants.FeeTypeFlat:
						feeAmount += data.Amount
					case constants.FeeTypePercentage:

						percent := (data.Amount / 100) * amount
						feeAmount += percent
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
