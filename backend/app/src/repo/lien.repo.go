package repo

import (
	"context"
	"errors"
	"strings"
	"time"

	"backend.app/src/common/message"
	"github.com/Vaulta-Inc/go-internals/models"

	"github.com/google/uuid"
	"github.com/rs/zerolog/log"
)

// CreateLien creates a new lien in the database
// It returns the created lien or an error if the creation fails.
func (r *Repo) CreateLien(ctx context.Context, lien *models.Lien) (*models.Lien, error) {
	db := r.Repo.BusinessDb.WithContext(ctx).Create(lien)
	if db.Error != nil {
		log.Err(db.Error).Msgf("Lien::CreateLien error: %v, (%v)", "", db.Error)
		if strings.Contains(db.Error.Error(), "duplicate key value") {
			return nil, errors.New("an error occurred")
		}
		return nil, errors.New("an error occurred")
	}
	return lien, nil
}

// GetLien retrieves a lien from the database based on the provided filter.
// It returns the lien if found, or an error if not found or if there is a
func (r *Repo) GetLien(ctx context.Context, filter map[string]any) (*models.Lien, error) {
	var lien models.Lien
	db := r.Repo.BusinessDb.WithContext(ctx).Where(filter).Find(&lien)
	if db.Error != nil {
		log.Err(db.Error).Msgf("Lien::GetLien error: %v, (%v)", "record not found", db.Error)
		return nil, errors.New("record not found")
	}
	if lien.Id == uuid.Nil {
		return nil, message.ErrLienNotFound
	}
	return &lien, nil
}

// UpdateLienStatus updates the status of a lien in the database.
// It returns an error if the update fails.
func (r *Repo) UpdateLienStatus(ctx context.Context, lienId uuid.UUID, status string) error {
	db := r.Repo.BusinessDb.WithContext(ctx).Model(&models.Lien{
		Id: lienId,
	}).UpdateColumns(&models.Lien{
		Status:    status,
		UpdatedAt: time.Now(),
	})

	if db.Error != nil {
		log.Err(db.Error).Msgf("Lien::UpdateLienStatus error: %v, (%v)", "update failed", db.Error)
		return errors.New("lien update failed")
	}
	return nil
}
