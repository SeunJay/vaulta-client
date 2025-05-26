package repo

import (
	"context"
	"time"

	"backend.app/src/common/message"
	"github.com/Vaulta-Inc/go-internals/models"
	"github.com/google/uuid"
)

// GetExchangeRate gets a single system rate by the set field(s)
func (r *Repo) GetExchangeRate(ctx context.Context, filter map[string]interface{}) (*models.SystemRate, error) {
	var systemRate models.SystemRate
	db := r.Repo.BusinessDb.WithContext(ctx).Where(filter).Find(&systemRate)
	if db.Error != nil {
		r.log.Error("Basic::GetExchangeRate error: %v, (%v)", "record not found", db.Error)
		return &systemRate, message.ErrSomethingWentWrong
	}
	// means no record was found
	if systemRate.Id == uuid.Nil {
		return nil, message.ErrExchangeRateNotFound
	}

	return &systemRate, nil
}

// GetLatestExchangeRate gets the most recent system rate that matches the filter criteria
func (r *Repo) GetLatestExchangeRate(ctx context.Context, filter map[string]any) (*models.SystemRate, error) {
	var systemRate models.SystemRate

	db := r.Repo.BusinessDb.WithContext(ctx).
		Where(filter).
		Order("created_at DESC").
		Limit(1).
		Find(&systemRate)

	if db.Error != nil {
		r.log.Error("Basic::GetLatestExchangeRate error: %v, (%v)", "record not found", db.Error)
		return &systemRate, message.ErrSomethingWentWrong
	}

	// means no record was found
	if systemRate.Id == uuid.Nil {
		return nil, message.ErrExchangeRateNotFound
	}

	return &systemRate, nil
}

// GetExchangeRatesByInterval get all exchange rates within a particular interval
func (r *Repo) GetExchangeRatesByInterval(ctx context.Context, filter map[string]any, interval int) ([]*models.SystemRate, error) {
	var rates []*models.SystemRate
	sevenDaysAgo := time.Now().UTC().AddDate(0, 0, -interval)
	db := r.Repo.BusinessDb.WithContext(ctx).Model(&models.SystemRate{})
	if interval != 0 {
		db = db.Where("created_at >= ?", sevenDaysAgo)
	}

	db = db.Where(filter).Order("created_at DESC").Find(&rates)
	if db.Error != nil {
		r.log.Error("Basic::GetExchangeRatesByInterval error: %v, (%v)", "record not found", db.Error)
		return nil, message.ErrRecordNotFound
	}
	return rates, nil
}
