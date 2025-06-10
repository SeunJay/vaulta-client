package repo

import (
	"context"
	"errors"
	"strings"
	"time"

	"backend.app/src/common/message"
	"github.com/Vaulta-Inc/go-internals/models"
	"github.com/google/uuid"
)

// CreateBeneficiary adds a new beneficiary provider to the database
func (r *Repo) CreateBeneficiaryProvider(ctx context.Context, beneficiaryProvider *models.BeneficiaryProvider) (*models.BeneficiaryProvider, error) {
	now := time.Now().UTC()
	beneficiaryProvider.CreatedAt = now
	beneficiaryProvider.UpdatedAt = &now
	db := r.Repo.BusinessDb.WithContext(ctx).Table("beneficiary_providers").Create(beneficiaryProvider)
	if db.Error != nil {
		r.log.Error("Basic::CreateBeneficiaryProvider error: %v, (%v)", "", db.Error)
		if strings.Contains(db.Error.Error(), "duplicate key value") {
			return nil, message.ErrSomethingWentWrong
		}
		return nil, errors.New("an error occurred")
	}
	return beneficiaryProvider, nil
}

// GetBeneficiaryProvider gets a single beneficiary provider by the set field(s)
func (r *Repo) GetBeneficiaryProvider(ctx context.Context, filter map[string]any) (*models.BeneficiaryProvider, error) {
	var beneficiaryProvider models.BeneficiaryProvider
	db := r.Repo.BusinessDb.WithContext(ctx).Table("beneficiary_providers").Where(filter)
	db = db.Find(&beneficiaryProvider)
	if db.Error != nil {
		r.log.Error("Basic::GetBeneficiaryProvider error: %v, (%v)", "record not found", db.Error)
		return nil, message.ErrSomethingWentWrong
	}

	// means no record was found
	if beneficiaryProvider.Id == uuid.Nil {
		return nil, message.ErrBeneficiaryProviderNotFound
	}

	return &beneficiaryProvider, nil
}
