package repo

import (
	"context"
	"errors"
	"fmt"
	"strings"

	"backend.app/src/common/message"
	"github.com/Vaulta-Inc/go-internals/common/constants"
	"github.com/Vaulta-Inc/go-internals/models"

	"github.com/google/uuid"
	"github.com/rs/zerolog/log"
)

// CreateBalance adds user record to the database
func (r *Repo) CreateBalance(ctx context.Context, balance *models.Balance) (*models.Balance, error) {
	db := r.Repo.BusinessDb.WithContext(ctx).Create(balance)
	if db.Error != nil {
		log.Err(db.Error).Msgf("CreateBalance error: %v, (%v)", "", db.Error)
		if strings.Contains(db.Error.Error(), "duplicate key value") {
			return nil, errors.New("an error occurred")
		}
		return nil, errors.New("an error occurred")
	}
	return balance, nil
}

// GetBalanceById Gets a Balance by its Id
func (r *Repo) GetBalanceById(ctx context.Context, balanceId uuid.UUID) (*models.Balance, error) {
	var balance models.Balance
	db := r.Repo.BusinessDb.WithContext(ctx).Where("id = ?", balanceId).Find(&balance)
	if db.Error != nil {
		log.Err(db.Error).Msgf("GetBalanceById error: %v, (%v)", "record not found", db.Error)
		return nil, errors.New("record not found")
	}
	if balance.Id == uuid.Nil {
		return nil, message.ErrAccountNotFound
	}
	return &balance, nil
}

func (r *Repo) GetSingleBalance(ctx context.Context, filter map[string]interface{}) (*models.Balance, error) {
	var balance models.Balance
	db := r.Repo.BusinessDb.WithContext(ctx).Where(filter).Find(&balance)
	if db.Error != nil {
		log.Err(db.Error).Msgf("Basic::GetSingleBalance error: %v, (%v)", "record not found", db.Error)
		return &balance, errors.New("record not found")
	}
	if balance.Id == uuid.Nil {
		return nil, message.ErrAccountNotFound
	}
	return &balance, nil
}

func (r *Repo) GetBalanceHistory(ctx context.Context, filter map[string]interface{}, sort string, limit ...int) ([]*models.BalanceHistory, error) {
	var balanceHistory []*models.BalanceHistory
	var field, order string

	query := r.Repo.BusinessDb.WithContext(ctx).Model(&models.BalanceHistory{})
	if filter != nil {
		query = query.Where(filter)
	}

	// created_at:asc
	if sort != "" {
		splittedSort := strings.Split(sort, ":")
		field = splittedSort[0]
		order = splittedSort[1]
		query = query.Order(fmt.Sprintf("balance_histories.%s %s", field, order))
	}

	if len(limit) > 0 {
		query = query.Limit(int(limit[0]))
	}

	query = query.Find(&balanceHistory)
	if query.Error != nil {
		log.Err(query.Error).Msgf("GetBalanceHistory error: %v, (%v)", "record not found", query.Error)
		return nil, errors.New("record not found")
	}
	return balanceHistory, nil
}

func (r *Repo) CreateBalanceWithHistory(ctx context.Context, balance models.Balance) (*models.Balance, error) {

	balanceHistory := models.BalanceHistory{
		Balance:   balance,
		Operation: "insert",
	}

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

	if err := tx.Model(&models.Balance{}).Create(&balance).Error; err != nil {
		tx.Rollback()
		return nil, err
	}
	balanceHistory.BalanceId = balance.Id

	if err := tx.Model(&models.BalanceHistory{}).Create(&balanceHistory).Error; err != nil {
		tx.Rollback()
		return nil, err
	}
	return &balance, tx.Commit().Error
}

func (r *Repo) UpdateBalanceLedger(ctx context.Context, balance *models.Balance, balanceHistory *models.BalanceHistory) (*models.BalanceTxnResponse, error) {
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
	// :TODO implement transaction locking instead
	// lock wallet
	//tx.Exec("LOCK TABLE wallets IN ACCESS EXCLUSIVE MODE")

	// update wallet
	balanceResponse := &models.BalanceTxnResponse{}

	if err := tx.WithContext(ctx).Model(&models.Balance{}).Where("id = ?", balance.Id).UpdateColumns(balance).Error; err != nil {
		tx.Rollback()
		return nil, err
	}
	// insert wallet history
	if err := tx.WithContext(ctx).Model(&models.BalanceHistory{}).Create(balanceHistory).Error; err != nil {
		tx.Rollback()
		return nil, err
	}

	// if balance.Mode == models.TransactionMode.Debit {
	// 	balanceResponse.DebitWalletHistoryId = balanceHistory.Id
	// }

	if balance.Mode == string(constants.TransactionModeCredit) {
		balanceResponse.CreditTransactionId = *balance.TransactionId
		//balanceResponse.CreditWalletHistoryId = balanceHistory.Id
	}

	// if balance.Mode == models.TransactionMode.PlaceLien {
	// 	balanceResponse.PlaceLienHistoryId = balanceHistory.Id
	// }

	// if balance.Mode == models.TransactionMode.DebitLien {
	// 	balanceResponse.DebitLienHistoryId = balanceHistory.Id
	// }

	// if balance.Mode == models.TransactionMode.ReverseLien {
	// 	balanceResponse.ReverseLienHistoryId = balanceHistory.Id
	//}

	return balanceResponse, tx.Commit().Error
}
