package repo

import (
	"context"
	"strings"
	"time"

	"backend.app/src/common/message"
	"github.com/Vaulta-Inc/go-internals/models"
	"github.com/google/uuid"
)

// CreateBusinessProvider adds a new business provider to the database
func (r *Repo) CreateBusinessProvider(ctx context.Context, businessProvider *models.BusinessProvider) (*models.BusinessProvider, error) {
	now := time.Now().UTC()
	businessProvider.CreatedAt = now
	businessProvider.UpdatedAt = &now
	db := r.Repo.BusinessDb.WithContext(ctx).Table("business_providers").Create(businessProvider)
	if db.Error != nil {
		r.log.Error("Basic::CreateBusinessProvider error: %v, (%v)", "", db.Error)
		if strings.Contains(db.Error.Error(), "duplicate key value") {
			return nil, message.ErrSomethingWentWrong
		}
		return nil, message.ErrSomethingWentWrong
	}
	return businessProvider, nil
}

// GetBusinessProvider gets a single business provider by the set field(s)
func (r *Repo) GetBusinessProvider(ctx context.Context, filter map[string]any) (*models.BusinessProvider, error) {
	var businessProvider models.BusinessProvider
	db := r.Repo.BusinessDb.WithContext(ctx).Table("business_providers").Where(filter)
	db = db.Find(&businessProvider)
	if db.Error != nil {
		r.log.Error("Basic::GetBeneficiary error: %v, (%v)", "record not found", db.Error)
		return &businessProvider, message.ErrSomethingWentWrong
	}

	// means no record was found
	if businessProvider.Id == uuid.Nil {
		return nil, message.ErrBusinessProviderNotFound
	}

	return &businessProvider, nil
}
