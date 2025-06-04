package repo

import (
	"context"
	"strings"
	"time"

	"backend.app/src/common/message"
	"github.com/Vaulta-Inc/go-internals/common/helpers"
	"github.com/Vaulta-Inc/go-internals/models"
	"github.com/google/uuid"
)

// CreateApproval adds an approval record to the database
func (r *Repo) CreateApproval(ctx context.Context, approval *models.Approval) (*models.Approval, error) {
	now := time.Now().UTC()
	approval.CreatedAt = now
	approval.UpdatedAt = &now
	db := r.Repo.BusinessDb.WithContext(ctx).Create(approval)
	if db.Error != nil {
		r.log.Error("Basic::CreateApproval error: %v, (%v)", "", db.Error)
		if strings.Contains(db.Error.Error(), "duplicate key value") {
			return nil, message.ErrSomethingWentWrong
		}
		return nil, message.ErrSomethingWentWrong
	}
	return approval, nil
}

// UpdateApprovalById updates a single approval by a given id
func (r *Repo) UpdateApprovalById(ctx context.Context, id uuid.UUID, data map[string]any) error {
	if len(data) != 0 {
		data["updated_at"] = helpers.PointerTime(time.Now().UTC())
		db := r.Repo.BusinessDb.WithContext(ctx).Model(&models.Account{
			Id: id,
		}).UpdateColumns(data)
		if db.Error != nil {
			r.log.Error("Basic::UpdateApprovalById error: %v, (%v)", "update not successful", db.Error)
			return message.ErrSomethingWentWrong
		}
	}

	return nil
}
