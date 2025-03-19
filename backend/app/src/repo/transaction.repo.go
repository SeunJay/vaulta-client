package repo

import (
	"context"
	"errors"
	"fmt"
	"strings"
	"time"

	"backend.app/src/common/message"
	"github.com/Vaulta-Inc/go-internals/models"

	"github.com/google/uuid"
	"github.com/rs/zerolog/log"
	"gorm.io/datatypes"
)

func (r *Repo) CreateTransaction(ctx context.Context, transaction *models.Transaction) (*models.Transaction, error) {
	transaction.CreatedAt = time.Now().UTC()
	transaction.UpdatedAt = time.Now().UTC()
	db := r.Repo.BusinessDb.WithContext(ctx).Create(transaction)
	if db.Error != nil {
		log.Err(db.Error).Msgf("Transaction::CreateTransaction error: %v, (%v)", "", db.Error)
		if strings.Contains(db.Error.Error(), "duplicate key value") {
			return nil, errors.New("an error occured")
		}
		return nil, errors.New("an error occured")
	}
	return transaction, nil
}

func (r *Repo) GetTransactionById(ctx context.Context, id uint64) (*models.Transaction, error) {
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
		log.Err(db.Error).Msgf("Basic::GetTransactionById error: %v, (%v)", "record not found", db.Error)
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
		log.Err(db.Error).Msgf("Basic::GetTransactionById error: %v, (%v)", "record not found", db.Error)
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
		log.Err(db.Error).Msgf("Basic::GetTransactionById error: %v, (%v)", "record not found", db.Error)
		return &transaction, errors.New("record not found")
	}
	if transaction.Id == uuid.Nil {
		return nil, message.ErrTransactionNotFound
	}
	return &transaction, nil
}

func (r *Repo) UpdateTransactionByID(ctx context.Context, id uuid.UUID, txn *models.Transaction) error {
	txn.UpdatedAt = time.Now()
	db := r.Repo.BusinessDb.WithContext(ctx).Model(&models.Transaction{
		Id: id,
	}).UpdateColumns(txn)
	if db.Error != nil {
		log.Err(db.Error).Msgf("Basic::UpdateTransactionByID error: %v, (%v)", "update not successful", db.Error)
		return errors.New("update not successful")
	}

	return nil
}
func (r *Repo) GetAllTransactions(ctx context.Context, where map[string]interface{}, query *models.APIPagingDto) (*models.TransactionsResponse, error) {
	var transactions []*models.Transaction
	var count, queryCount int64
	queryInfo, offset := getPaginationInfo(query)

	db := r.Repo.BusinessDb.WithContext(ctx).Model(&models.Transaction{}).Where(where)
	filters := getFilterFromQuery(query.Filter)
	for _, filter := range filters {
		db = db.Where(fmt.Sprintf("%s %s ?", filter.field, filter.condition), filter.value)
	}
	// then do counting of all
	db.Count(&count)

	if queryInfo.Limit > 0 {
		db = db.Offset(offset).Limit(queryInfo.Limit)
	}

	db = db.Order(fmt.Sprintf("transactions.%s %s", queryInfo.Sort, queryInfo.Direction)).
		Find(&transactions)
	db.Count(&queryCount)

	if db.Error != nil {
		log.Err(db.Error).Msgf("Basic::GetAll error: %v, (%v)", "record not found", db.Error)
		return nil, errors.New("record not found")
	}

	pagingInfo := getPagingInfo(queryInfo, int(count))
	return &models.TransactionsResponse{
		Transactions: transactions,
		PageInfo:     pagingInfo,
	}, nil
}

func (r *Repo) GetTransactions(ctx context.Context, filter map[string]interface{}) ([]*models.Transaction, error) {
	var transactions []*models.Transaction
	db := r.Repo.BusinessDb.WithContext(ctx).Model(&models.Transaction{}).Where(filter).Find(&transactions)
	if db.Error != nil {
		log.Err(db.Error).Msgf("Basic::GetAll error: %v, (%v)", "record not found", db.Error)
		return nil, errors.New("record not found")
	}
	return transactions, nil
}

func (r *Repo) GetTransactionsSum(ctx context.Context, filter map[string]interface{}) (models.TransactionsSum, error) {
	var sum models.TransactionsSum
	db := r.Repo.BusinessDb.WithContext(ctx).Model(&models.Transaction{}).Where(filter).Select("SUM(amount) as total_amount,SUM(fee) as total_fees").Scan(&sum)
	if db.Error != nil {
		log.Err(db.Error).Msgf("Basic::SumTransactions error: %v, (%v)", "record not found", db.Error)
		return models.TransactionsSum{}, errors.New("record not found")
	}

	return sum, nil
}

func (r *Repo) GetTransactionsIntervalSum(ctx context.Context, filter, interval string, userId uuid.UUID) (models.TransactionsSum, error) {
	var sum models.TransactionsSum
	db := r.Repo.BusinessDb.WithContext(ctx).Model(&models.Transaction{}).Where(fmt.Sprintf("created_at > now() - interval '%s'", interval)).Where("user_id = ?", userId)
	filters := getFilterFromQuery(filter)
	for _, filter := range filters {
		db = db.Where(fmt.Sprintf("%s %s ?", filter.field, filter.condition), filter.value)
	}

	db = db.Select("SUM(amount) as total_amount,SUM(fee) as total_fees").Scan(&sum)
	if db.Error != nil {
		log.Err(db.Error).Msgf("Basic::SumTransactionsInterval error: %v, (%v)", "record not found", db.Error)
		return models.TransactionsSum{}, errors.New("record not found")
	}
	return sum, nil
}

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
