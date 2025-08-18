package repo

import (
	"context"
	"strings"
	"time"

	"github.com/Vaulta-Inc/go-internals/models"

	"backend.app/src/common/message"
)

// CreateChangeHistory adds a new change history record to the database
func (r *Repo) CreateChangeHistory(ctx context.Context, changeHistory *models.ChangeHistory) (*models.ChangeHistory, error) {
	changeHistory.CreatedAt = time.Now().UTC()
	db := r.Repo.BusinessDb.WithContext(ctx).Table("change_history").Create(changeHistory)
	if db.Error != nil {
		r.log.Error("Basic::CreateChangeHistory error: %v, (%v)", "", db.Error)
		if strings.Contains(db.Error.Error(), "duplicate key value") {
			return nil, message.ErrSomethingWentWrong
		}
		return nil, message.ErrSomethingWentWrong
	}
	return changeHistory, nil
}

// GetChangeHistory gets a single change history by the set field(s)
func (r *Repo) GetChangeHistory(ctx context.Context, filter map[string]any) ([]*models.ChangeHistory, error) {
	var changeHistory []*models.ChangeHistory
	db := r.Repo.BusinessDb.WithContext(ctx).Table("change_history").Where(filter).Find(&changeHistory)
	if db.Error != nil {
		r.log.Error("Basic::GetChangeHistory error: %v, (%v)", "record not found", db.Error)
		return nil, message.ErrSomethingWentWrong
	}
	return changeHistory, nil
}
