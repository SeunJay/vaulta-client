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

// CreateBusiness adds a business record to the database
func (r *Repo) CreateBusiness(ctx context.Context, business *models.Business) (*models.Business, error) {
	business.CreatedAt = time.Now().UTC()
	business.UpdatedAt = time.Now().UTC()
	db := r.Repo.BusinessDb.WithContext(ctx).Create(business)
	if db.Error != nil {
		r.log.Error("Basic::CreateBusiness error: %v, (%v)", "", db.Error)
		if strings.Contains(db.Error.Error(), "duplicate key value") {
			return nil, errors.New("an error occurred")
		}
		return nil, errors.New("an error occurred")
	}
	return business, nil
}

// GetBusiness gets a single business by the set field(s)
func (r *Repo) GetBusiness(ctx context.Context, filter map[string]interface{}) (*models.Business, error) {
	var business models.Business
	db := r.Repo.BusinessDb.WithContext(ctx).Where(filter).Find(&business)
	if db.Error != nil {
		r.log.Error("Basic::GetBusiness error: %v, (%v)", "record not found", db.Error)
		return &business, errors.New("something went wrong")
	}

	// means no record was found
	if business.Id == uuid.Nil {
		return nil, message.ErrBusinessNotFound
	}

	return &business, nil
}

// UpdateBusinessByID updates a single business by a given id
func (r *Repo) UpdateBusinessByID(ctx context.Context, id uuid.UUID, business *models.Business) error {
	business.UpdatedAt = time.Now().UTC()
	db := r.Repo.BusinessDb.WithContext(ctx).Model(&models.Business{
		Id: id,
	}).UpdateColumns(business)
	if db.Error != nil {
		r.log.Error("Basic::UpdateBusinessByID error: %v, (%v)", "update not successful", db.Error)
		return errors.New("update not successful")
	}

	return nil
}
