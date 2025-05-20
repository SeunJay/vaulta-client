package repo

import (
	"context"
	"errors"
	"github.com/Vaulta-Inc/go-internals/models"
)

func (r *Repo) GetMultipleFees(ctx context.Context, filter map[string]any) ([]*models.Fee, error) {
	var fees []*models.Fee
	db := r.Repo.BusinessDb.WithContext(ctx).Model(&models.Fee{}).Where(filter).Order("sequence asc").Find(&fees)
	if db.Error != nil {
		r.log.Error("Basic::GetMultipleFees error: %v, (%v)", "record not found", db.Error)
		return fees, errors.New("something went wrong")
	}
	return fees, nil
}
