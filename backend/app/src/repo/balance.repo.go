package repo

import (
	"context"
	"errors"
	"fmt"
	"strings"

	"backend.app/src/common/message"
	"github.com/Vaulta-Inc/go-internals/models"
	"gorm.io/gorm/clause"

	"github.com/google/uuid"
	"github.com/rs/zerolog/log"
)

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

func (r *Repo) GetSingleBalance(ctx context.Context, filter map[string]any) (*models.Balance, error) {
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

func (r *Repo) GetBalanceHistory(ctx context.Context, filter map[string]any, sort string, limit ...int) ([]*models.BalanceHistory, error) {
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

func (r *Repo) UpdateBalanceLedger(ctx context.Context, balanceId uuid.UUID, balanceFields map[string]interface{}) (*models.BalanceTxnResponse, error) {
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

	// update wallet
	balanceResponse := &models.BalanceTxnResponse{}
	var newBalance models.Balance

	db := tx.WithContext(ctx).Model(&newBalance).Clauses(clause.Returning{}).Where("id = ?", balanceId).Updates(balanceFields)
	if db.Error != nil {
		tx.Rollback()
		r.log.Debug("UPDATE LEDGER ERROR 1 : %v", db.Error)
		return nil, db.Error
	}
	r.log.Debug("NEW BALANCE - %v", newBalance)
	if err := tx.WithContext(ctx).Model(&newBalance).Clauses(clause.Returning{}).Where("id = ?", balanceId).Updates(newBalance.GetBalanceUpdate()).Error; err != nil {
		tx.Rollback()
		r.log.Debug("UPDATE LEDGER ERROR 2 : %v", err)
		return nil, err
	}

	// insert wallet history
	if err := tx.WithContext(ctx).Model(&models.BalanceHistory{}).Create(newBalance.GetBalanceHistory()).Error; err != nil {
		tx.Rollback()
		r.log.Debug("UPDATE LEDGER ERROR 3 : %v", err)
		return nil, err
	}

	// if balance.Mode == string(constants.TransactionModeCredit) {
	// 	balanceResponse.CreditTransactionId = *balance.TransactionId
	// 	//balanceResponse.CreditWalletHistoryId = balanceHistory.Id
	// }

	return balanceResponse, tx.Commit().Error
}
