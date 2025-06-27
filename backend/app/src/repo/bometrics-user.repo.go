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

// BiometricUser adds a bio metric user record to the database
func (r *Repo) CreateBiometricUser(ctx context.Context, biometricUser *models.BiometricsUser) (*models.BiometricsUser, error) {
	biometricUser.CreatedAt = time.Now().UTC()
	biometricUser.UpdatedAt = time.Now().UTC()
	db := r.Repo.BusinessDb.WithContext(ctx).Create(biometricUser)
	if db.Error != nil {
		r.log.Error("Basic::CreateBiometricUser error: %v, (%v)", "", db.Error)
		if strings.Contains(db.Error.Error(), "duplicate key value") {
			return nil, errors.New("an error occurred")
		}
		return nil, errors.New("an error occurred")
	}

	return biometricUser, nil
}

// GetBiometricUser gets a single biometric user by the set field(s)
func (r *Repo) GetBiometricUser(ctx context.Context, filter map[string]interface{}) (*models.BiometricsUser, error) {
	var biometricUser models.BiometricsUser
	db := r.Repo.BusinessDb.WithContext(ctx).Where(filter).Find(&biometricUser)
	if db.Error != nil {
		r.log.Error("Basic::GetBiometricUser error: %v, (%v)", "record not found", db.Error)
		return &biometricUser, errors.New("something went wrong")
	}

	// means no record was found
	if biometricUser.Id == uuid.Nil {
		return nil, message.ErrRoleNotFound
	}

	return &biometricUser, nil
}

// GetMultipleBiometricUsers gets multiple biometric users by the set field(s)
func (r *Repo) GetMultipleBiometricUsers(ctx context.Context, filter map[string]any) ([]*models.BiometricsUser, error) {
	var biometricUsers []*models.BiometricsUser
	db := r.Repo.BusinessDb.WithContext(ctx).Model(&models.BiometricsUser{}).Where(filter).Debug().Find(&biometricUsers)
	if db.Error != nil {
		r.log.Error("Basic::GetMultipleBiometricUsers error: %v, (%v)", "record not found", db.Error)
		return biometricUsers, message.ErrSomethingWentWrong
	}
	return biometricUsers, nil
}

// UpdateBiometricUserById updates a single biometric user by a given id
func (r *Repo) UpdateBiometricUserById(ctx context.Context, id uuid.UUID, biometricUser *models.BiometricsUser) error {
	biometricUser.UpdatedAt = time.Now().UTC()
	db := r.Repo.BusinessDb.WithContext(ctx).Model(&models.BiometricsUser{
		Id: id,
	}).UpdateColumns(biometricUser)
	if db.Error != nil {
		r.log.Error("Basic::UpdateBiometricUserById error: %v, (%v)", "update not successful", db.Error)
		return errors.New("update not successful")
	}

	return nil
}

// UpdateBiometricUserByFields updates a single biometric user by set fields
func (r *Repo) UpdateBiometricUserByFields(ctx context.Context, where map[string]any, biometricUser *models.BiometricsUser) error {
	biometricUser.UpdatedAt = time.Now().UTC()
	db := r.Repo.BusinessDb.WithContext(ctx).Model(&models.BiometricsUser{}).UpdateColumns(biometricUser).Where(where)
	if db.Error != nil {
		r.log.Error("Basic::UpdateBiometricUserByFields error: %v, (%v)", "update not successful", db.Error)
		return errors.New("update not successful")
	}

	return nil
}
