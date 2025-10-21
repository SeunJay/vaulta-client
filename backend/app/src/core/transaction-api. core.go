package core

import (
	"context"

	"github.com/google/uuid"

	"backend.app/src/dtos"
	"github.com/Vaulta-Inc/go-internals/common/constants"
	"github.com/Vaulta-Inc/go-internals/common/helpers"
	"github.com/Vaulta-Inc/go-internals/models"
	"github.com/Vaulta-Inc/go-internals/response"
)

// ApiGetAllTransactions gets multiple transactions with pagination via api
func (c *Core) ApiGetAllTransactions(ctx context.Context, user *models.User, query *models.APIPagingDto) *response.Response {
	result, err := c.repo.GetAllTransactions(ctx, user.BusinessId, query)
	if err != nil {
		return response.ServerError(err)
	}

	return response.Success(constants.TransactionsSuccessfullyFetched, &dtos.ApiTransactionsDtoResponse{
		Transactions: dtos.ParseToApiTransactions(c.Config.AppEnv, result.Transactions),
		PageInfo:     result.PageInfo,
	})
}

// ApiGetSingleTransaction gets a single transaction by its id via api
func (c *Core) ApiGetSingleTransaction(ctx context.Context, transactionHash string, businessId uuid.UUID) *response.Response {
	filter := helpers.Map{
		"txn_hash":    transactionHash,
		"business_id": businessId,
	}

	transaction, invoiceUrl, err := c.fetchSingleTransaction(ctx, filter, businessId)
	if err != nil {
		return response.ServerError(err)
	}
	return response.Success(constants.TransactionSuccessfullyFetched, dtos.ParseToApiTransactionDto(c.Config.AppEnv, transaction, invoiceUrl))
}
