package repo

import (
	"context"
	"time"

	"github.com/google/uuid"

	"backend.app/src/common/message"
	"github.com/Vaulta-Inc/go-internals/common/constants"
	"github.com/Vaulta-Inc/go-internals/common/helpers"
	"github.com/Vaulta-Inc/go-internals/models"
)

// CreateApiKey adds an api key record to the database
func (r *Repo) CreateApiKey(ctx context.Context, apiKey *models.ApiKey) (*models.ApiKey, error) {
	now := time.Now().UTC()
	apiKey.CreatedAt = now
	apiKey.UpdatedAt = &now
	db := r.Repo.BusinessDb.WithContext(ctx).Create(apiKey)
	if db.Error != nil {
		r.log.Error("Basic::CreateApiKey error: %v, (%v)", "", db.Error)
		return nil, message.ErrAnErrorOccurred
	}
	return apiKey, nil
}

// GetApiKey gets a single api key by the set field(s)
func (r *Repo) GetApiKey(ctx context.Context, filter map[string]interface{}) (*models.ApiKey, error) {
	var apiKey models.ApiKey
	db := r.Repo.BusinessDb.WithContext(ctx).Where(filter).Find(&apiKey)
	if db.Error != nil {
		r.log.Error("Basic::GetApiKey error: %v, (%v)", "record not found", db.Error)
		return &apiKey, message.ErrSomethingWentWrong
	}

	// means no record was found
	if apiKey.Id == uuid.Nil {
		return nil, message.ErrApiKeyNotFound
	}

	return &apiKey, nil
}

// InvalidateLastActiveApiKey sets the most recent active API key as inactive
func (r *Repo) InvalidateLastActiveApiKey(ctx context.Context, businessID uuid.UUID) error {
	updatedAt := time.Now().UTC()
	update := map[string]interface{}{"updated_at": updatedAt, "status": constants.ApiKeyStatusInActive.String()}
	db := r.Repo.BusinessDb.WithContext(ctx).Debug().
		Model(&models.ApiKey{}).
		Where("business_id = ? AND status = ?", businessID, constants.ApiKeyStatusActive.String()).
		UpdateColumns(update)

	if db.Error != nil {
		r.log.Error("Repo::InvalidateLastActiveApiKey failed: %v", db.Error)
		return message.ErrSomethingWentWrong
	}
	return nil
}

// UpdateApiKeyByID updates a single api key by a given id
func (r *Repo) UpdateApiKeyByID(ctx context.Context, id, businessId uuid.UUID, data map[string]interface{}) error {
	if len(data) != 0 {
		data["created_at"] = helpers.PointerTime(time.Now().UTC())

		db := r.Repo.BusinessDb.WithContext(ctx).Model(&models.ApiKey{
			Id:         id,
			BusinessId: businessId,
		}).UpdateColumns(data)
		if db.Error != nil {
			r.log.Error("Basic::UpdateApiKeyByID error: %v, (%v)", "update not successful", db.Error)
			return message.ErrUpdateNotSuccessful
		}
	}

	return nil
}
