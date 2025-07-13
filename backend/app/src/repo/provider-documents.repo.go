package repo

import (
	"context"
	"strings"
	"time"

	"github.com/Vaulta-Inc/go-internals/common/helpers"
	"github.com/Vaulta-Inc/go-internals/models"
	"github.com/google/uuid"

	"backend.app/src/common/message"
)

// CreateProviderDocument adds a new provider's document record to the database
func (r *Repo) CreateProviderDocument(ctx context.Context, providerDocument *models.ProviderDocument) (*models.ProviderDocument, error) {
	providerDocument.CreatedAt = time.Now().UTC()
	db := r.Repo.BusinessDb.WithContext(ctx).Create(providerDocument)
	if db.Error != nil {
		r.log.Error("Basic::CreateProviderDocument error: %v, (%v)", "", db.Error)
		if strings.Contains(db.Error.Error(), "duplicate key value") {
			return nil, message.ErrSomethingWentWrong
		}
		return nil, message.ErrSomethingWentWrong
	}
	return providerDocument, nil
}

// GetProviderDocument gets a single provider document by the set field(s)
func (r *Repo) GetProviderDocument(ctx context.Context, filter map[string]any) (*models.ProviderDocument, error) {
	var providerDocument models.ProviderDocument
	db := r.Repo.BusinessDb.WithContext(ctx).Model(&models.ProviderDocument{}).Where(filter)
	db = db.Find(&providerDocument)
	if db.Error != nil {
		r.log.Error("Basic::GetProviderDocument error: %v, (%v)", "record not found", db.Error)
		return &providerDocument, message.ErrSomethingWentWrong
	}

	// means no record was found
	if providerDocument.Id == uuid.Nil {
		return nil, message.ErrProviderDocumentNotFound
	}
	return &providerDocument, nil
}

// UpdateProviderDocumentById updates a single approval by a given id
func (r *Repo) UpdateProviderDocumentById(ctx context.Context, id uuid.UUID, data map[string]any) error {
	if len(data) != 0 {
		data["updated_at"] = helpers.PointerTime(time.Now().UTC())
		db := r.Repo.BusinessDb.WithContext(ctx).Model(&models.ProviderDocument{
			Id: id,
		}).UpdateColumns(data)
		if db.Error != nil {
			r.log.Error("Basic::UpdateProviderDocumentById error: %v, (%v)", "update not successful", db.Error)
			return message.ErrSomethingWentWrong
		}
	}
	return nil
}
