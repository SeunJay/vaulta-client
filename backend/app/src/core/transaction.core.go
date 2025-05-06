package core

import (
	"context"
	"github.com/Vaulta-Inc/go-internals/common/constants"
	"github.com/Vaulta-Inc/go-internals/models"
	"github.com/Vaulta-Inc/go-internals/response"
	"github.com/google/uuid"
)

// GetAllTransactions gets multiple transactions with pagination
func (c *Core) GetAllTransactions(ctx context.Context, user *models.User, query *models.APIPagingDto) *response.Response {
	result, err := c.repo.GetAllTransactions(ctx, user.BusinessId, query)
	if err != nil {
		return response.ServerError(err)
	}

	return response.Success(constants.TransactionsSuccessfullyFetched, result)
}

// GetSingleTransaction gets a single transaction by its id
func (c *Core) GetSingleTransaction(ctx context.Context, transactionId, businessId uuid.UUID) *response.Response {
	filter := map[string]interface{}{
		"id":          transactionId,
		"business_id": businessId,
	}

	transaction, err := c.repo.GetTransaction(ctx, filter)
	if err != nil {
		return response.ServerError(err)
	}

	return response.Success(constants.TransactionSuccessfullyFetched, transaction)
}
