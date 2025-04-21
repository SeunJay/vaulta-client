package repo

import (
	"context"
	"errors"

	"backend.app/src/common/message"
	"github.com/Vaulta-Inc/go-internals/models"
	"github.com/google/uuid"
	"github.com/rs/zerolog/log"
)

// GetGlAccountById gets a single gl account based on an id
func (r *Repo) GetGlAccountById(ctx context.Context, id uuid.UUID) (*models.GlAccount, error) {
	var account models.GlAccount
	db := r.Repo.BusinessDb.WithContext(ctx).Where("id = ?", id).Preload("Balance").Find(&account)
	if db.Error != nil {
		log.Err(db.Error).Msgf("Basic::GetGlAccountById error: %v, (%v)", "record not found", db.Error)
		return &account, errors.New("record not found")
	}
	if account.Id == uuid.Nil {
		return nil, message.ErrGlAccountNotFound
	}
	return &account, nil
}

// GetSingleGlAccount gets a single gl account based on set fields
func (r *Repo) GetSingleGlAccount(ctx context.Context, filter map[string]any) (*models.GlAccount, error) {
	var account models.GlAccount
	db := r.Repo.BusinessDb.WithContext(ctx).Where(filter).Preload("Balance").Find(&account)
	if db.Error != nil {
		log.Err(db.Error).Msgf("Basic::GetSingleGlAccount error: %v, (%v)", "record not found", db.Error)
		return &account, errors.New("record not found")
	}
	if account.Id == uuid.Nil {
		return nil, message.ErrGlAccountNotFound
	}
	return &account, nil
}
