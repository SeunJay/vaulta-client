package repo

import (
	"context"
	"errors"
	"fmt"
	"strings"
	"time"

	"github.com/google/uuid"
	"github.com/rs/zerolog/log"
	"gorm.io/datatypes"

	"backend.app/src/common/message"
	"github.com/Vaulta-Inc/go-internals/common/constants"
	"github.com/Vaulta-Inc/go-internals/common/helpers"
	"github.com/Vaulta-Inc/go-internals/models"
)

// CreateTransaction creates a new transaction
func (r *Repo) CreateTransaction(ctx context.Context, transaction *models.Transaction) (*models.Transaction, error) {
	now := time.Now().UTC()
	transaction.CreatedAt = now
	transaction.UpdatedAt = &now
	db := r.Repo.BusinessDb.WithContext(ctx).Create(transaction)
	if db.Error != nil {
		log.Err(db.Error).Msgf("Transaction::CreateTransaction error: %v, (%v)", "", db.Error)
		if strings.Contains(db.Error.Error(), "duplicate key value") {
			return nil, errors.New("an error occured")
		}
		return nil, errors.New("an error occurred")
	}
	return transaction, nil
}

// CreateTransactionWithProcessorData creates a new transaction with its processor data in a db transaction
func (r *Repo) CreateTransactionWithProcessorData(ctx context.Context, transaction *models.Transaction, processorData *models.ProcessorData) (*models.Transaction, error) {
	now := time.Now().UTC()
	transaction.CreatedAt = now
	transaction.UpdatedAt = &now

	processorData.CreatedAt = now

	// start session
	tx := r.Repo.BusinessDb.Begin()
	defer func() {
		if r := recover(); r != nil {
			tx.Rollback()
		}
	}()

	if err := tx.Error; err != nil {
		return nil, err
	}

	if err := tx.Model(&models.Transaction{}).Create(&transaction).Error; err != nil {
		tx.Rollback()
		return nil, err
	}

	if err := tx.Model(&models.ProcessorData{}).Create(&processorData).Error; err != nil {
		tx.Rollback()
		return nil, err
	}
	return transaction, tx.Commit().Error
}

func (r *Repo) GetTransactionById(ctx context.Context, id uuid.UUID) (*models.Transaction, error) {
	var transaction models.Transaction
	db := r.Repo.BusinessDb.WithContext(ctx).Where("id = ?", id).Find(&transaction)
	if db.Error != nil {
		log.Err(db.Error).Msgf("Basic::GetTransactionById error: %v, (%v)", "record not found", db.Error)
		return &transaction, errors.New("record not found")
	}
	if transaction.Id == uuid.Nil {
		return nil, message.ErrTransactionNotFound
	}
	return &transaction, nil
}

func (r *Repo) GetTransactionByReference(ctx context.Context, reference string) (*models.Transaction, error) {
	var transaction models.Transaction
	db := r.Repo.BusinessDb.WithContext(ctx).Where("reference = ?", reference).Find(&transaction)
	if db.Error != nil {
		log.Err(db.Error).Msgf("Basic::GetTransactionByReference error: %v, (%v)", "record not found", db.Error)
		return &transaction, errors.New("record not found")
	}
	if transaction.Id == uuid.Nil {
		return nil, message.ErrTransactionNotFound
	}
	return &transaction, nil
}

func (r *Repo) GetTransactionFromJsonB(ctx context.Context, field, key, value string) (*models.Transaction, error) {
	var transaction models.Transaction
	db := r.Repo.BusinessDb.WithContext(ctx).Where(datatypes.JSONQuery(field).Equals(value, key)).Find(&transaction)
	if db.Error != nil {
		log.Err(db.Error).Msgf("Basic::GetTransactionFromJsonB error: %v, (%v)", "record not found", db.Error)
		return &transaction, errors.New("record not found")
	}
	if transaction.Id == uuid.Nil {
		return nil, message.ErrTransactionNotFound
	}
	return &transaction, nil
}

func (r *Repo) GetSingleTransaction(ctx context.Context, filter *models.Transaction) (*models.Transaction, error) {
	var transaction models.Transaction
	db := r.Repo.BusinessDb.WithContext(ctx).Where(filter).Find(&transaction)
	if db.Error != nil {
		log.Err(db.Error).Msgf("Basic::GetSingleTransaction error: %v, (%v)", "record not found", db.Error)
		return &transaction, errors.New("record not found")
	}
	if transaction.Id == uuid.Nil {
		return nil, message.ErrTransactionNotFound
	}
	return &transaction, nil
}

func (r *Repo) UpdateTransactionByID(ctx context.Context, id uuid.UUID, txn *models.Transaction) error {
	now := time.Now()
	txn.UpdatedAt = &now
	db := r.Repo.BusinessDb.WithContext(ctx).Model(&models.Transaction{
		Id: id,
	}).UpdateColumns(txn)
	if db.Error != nil {
		log.Err(db.Error).Msgf("Basic::UpdateTransactionByID error: %v, (%v)", "update not successful", db.Error)
		return errors.New("update not successful")
	}

	return nil
}

// GetAllTransactions gets multiple transactions with pagination
func (r *Repo) GetAllTransactions(ctx context.Context, businessId uuid.UUID, query *models.APIPagingDto) (*models.TransactionsResponse, error) {
	var transactions []*models.Transaction
	var queryCount int64
	query, _ = getPaginationInfo(query)

	isFirstPage := query.Cursor == ""
	pointsNext := false

	db := r.Repo.BusinessDb.WithContext(ctx).Model(&models.Transaction{}).Where("business_id = ?", businessId)
	filters := getFilterFromQuery(query.Filter)

	if query.Cursor != "" {
		decodedCursor, err := helpers.DecodeCursor(query.Cursor)
		if err != nil {
			return nil, err
		}
		pointsNext = decodedCursor["points_next"] == true
		operator, order := getPaginationOperator(pointsNext, query.Direction)
		whereStr := fmt.Sprintf("(created_at %s ? OR (created_at = ? AND id %s ?))", operator, operator)
		db = db.Where(whereStr, decodedCursor["created_at"], decodedCursor["created_at"], decodedCursor["id"])
		if order != "" {
			query.Direction = order
		}
	}

	db = buildWhere(db, query.Logic, filters)

	db = db.Limit(query.Limit + 1).
		Order(fmt.Sprintf("transactions.%s %s", query.Sort, query.Direction)).
		Find(&transactions)
	db.Count(&queryCount)
	if db.Error != nil {
		r.log.Error("Basic::GetAllTransactions error: %v, (%v)", "record not found", db.Error)
		return nil, errors.New("record not found")
	}

	hasPagination := len(transactions) > query.Limit
	if hasPagination {
		transactions = transactions[:query.Limit]
	}

	if !isFirstPage && !pointsNext {
		transactions = helpers.Reverse(transactions)
	}
	var cursorData CursorData
	query.Limit = len(transactions)
	if query.Limit > 0 {
		cursorData.FirstId = transactions[0].Id.String()
		cursorData.LastId = transactions[query.Limit-1].Id.String()
		cursorData.FirstCreatedAt = transactions[0].CreatedAt
		cursorData.LastCreatedAt = transactions[query.Limit-1].CreatedAt
	}

	pageInfo := calculatePagination(isFirstPage, hasPagination, cursorData, pointsNext)
	pagingInfo := getPagingInfo(query, int(queryCount))
	pagingInfo.NextCursor = pageInfo.NextCursor
	pagingInfo.PreviousCursor = pageInfo.PrevCursor

	return &models.TransactionsResponse{
		Transactions: transactions,
		PageInfo:     pagingInfo,
	}, nil

}

// GetTransaction gets a single transaction by the set field(s)
func (r *Repo) GetTransaction(ctx context.Context, filter map[string]interface{}) (*models.Transaction, error) {
	var transaction models.Transaction
	db := r.Repo.BusinessDb.WithContext(ctx).Where(filter).Find(&transaction)
	if db.Error != nil {
		r.log.Error("Basic::GetTransaction error: %v, (%v)", "record not found", db.Error)
		return &transaction, errors.New("something went wrong")
	}

	// means no record was found
	if transaction.Id == uuid.Nil {
		return nil, message.ErrTransactionNotFound
	}

	return &transaction, nil
}

// GetTransactionCompareAmounts gets a single transaction by the set field(s)
// Supports rounding-based search for amount column (e.g., "from_amount")
func (r *Repo) GetTransactionCompareAmounts(ctx context.Context, filter map[string]interface{}, amountField string, amount models.BigFloat, precisionLevel int) (*models.Transaction, error) {
	var transaction models.Transaction
	db := r.Repo.BusinessDb.WithContext(ctx)

	// apply normal filters from map
	for key, value := range filter {
		db = db.Where(key+" = ?", value)
	}

	db = db.Where(fmt.Sprintf("ROUND(%s::numeric, ?) = ROUND(?, ?)", amountField), precisionLevel, amount, precisionLevel)
	db = db.First(&transaction)
	if db.Error != nil {
		r.log.Error("Basic::GetTransactionCompareAmounts error: %v, (%v)", "record not found", db.Error)
		return &transaction, errors.New("something went wrong")
	}

	// means no record was found
	if transaction.Id == uuid.Nil {
		return nil, message.ErrTransactionNotFound
	}

	return &transaction, nil
}

func (r *Repo) GetTransactions(ctx context.Context, filter map[string]any) ([]*models.Transaction, error) {
	var transactions []*models.Transaction
	db := r.Repo.BusinessDb.WithContext(ctx).Model(&models.Transaction{}).Where(filter).Find(&transactions)
	if db.Error != nil {
		log.Err(db.Error).Msgf("Basic::GetAllTransactions error: %v, (%v)", "record not found", db.Error)
		return nil, errors.New("record not found")
	}
	return transactions, nil
}

// func (r *Repo) GetTransactionsSum(ctx context.Context, filter map[string]interface{}) (models.TransactionsSum, error) {
// 	var sum models.TransactionsSum
// 	db := r.Repo.BusinessDb.WithContext(ctx).Model(&models.Transaction{}).Where(filter).Select("SUM(amount) as total_amount,SUM(fee) as total_fees").Scan(&sum)
// 	if db.Error != nil {
// 		log.Err(db.Error).Msgf("Basic::SumTransactions error: %v, (%v)", "record not found", db.Error)
// 		return models.TransactionsSum{}, errors.New("record not found")
// 	}

// 	return sum, nil
// }

// func (r *Repo) GetTransactionsIntervalSum(ctx context.Context, filter, interval string, userId uuid.UUID) (models.TransactionsSum, error) {
// 	var sum models.TransactionsSum
// 	db := r.Repo.BusinessDb.WithContext(ctx).Model(&models.Transaction{}).Where(fmt.Sprintf("created_at > now() - interval '%s'", interval)).Where("user_id = ?", userId)
// 	filters := getFilterFromQuery(filter)
// 	for _, filter := range filters {
// 		db = db.Where(fmt.Sprintf("%s %s ?", filter.field, filter.condition), filter.value)
// 	}

// 	db = db.Select("SUM(amount) as total_amount,SUM(fee) as total_fees").Scan(&sum)
// 	if db.Error != nil {
// 		log.Err(db.Error).Msgf("Basic::SumTransactionsInterval error: %v, (%v)", "record not found", db.Error)
// 		return models.TransactionsSum{}, errors.New("record not found")
// 	}
// 	return sum, nil
// }

func (r *Repo) GetTransactionsIntervalNumber(ctx context.Context, filter, interval string, userId uuid.UUID) (int64, error) {
	var sum int64
	db := r.Repo.BusinessDb.WithContext(ctx).Model(&models.Transaction{})
	if interval != "" {
		db = db.Where(fmt.Sprintf("created_at > now() - interval '%s'", interval))
	}
	db = db.Where("user_id = ?", userId)
	filters := getFilterFromQuery(filter)
	for _, filter := range filters {
		db = db.Where(fmt.Sprintf("%s %s ?", filter.field, filter.condition), filter.value)
	}

	db = db.Count(&sum)
	if db.Error != nil {
		log.Err(db.Error).Msgf("Basic::GetTransactionsIntervalNumber error: %v, (%v)", "record not found", db.Error)
		return 0, errors.New("record not found")
	}
	return sum, nil
}

func (r *Repo) GetTransactionsByFilter(ctx context.Context, filter map[string]interface{}, query *models.APIPagingDto) (transactions []*models.Transaction, totalCount int64, err error) {
	// get total transactions count based on filter
	countDb := r.Repo.BusinessDb.WithContext(ctx).Model(&models.Transaction{}).Where(filter)
	filters := getFilterFromQuery(query.Filter)
	countDb = buildWhere(countDb, query.Logic, filters).Count(&totalCount)
	if countDb.Error != nil {
		r.log.Error("Basic::GetTransactionsByFilter count error: %v", countDb.Error)
		return nil, 0, errors.New("failed to get count")
	}

	db := r.Repo.BusinessDb.WithContext(ctx).Model(&models.Transaction{}).Where(filter).
		Where("transaction_type != ?", constants.TransactionTypeCurrencySwap) // exclude currency_swaps
	db = buildWhere(db, query.Logic, filters).Find(&transactions)
	if db.Error != nil {
		r.log.Error("Basic::GetTransactionsByFilter error: %v, (%v)", "record not found", db.Error)
		return nil, 0, errors.New("records not found")
	}

	return transactions, totalCount, nil
}
