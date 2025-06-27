package repo

import (
	"context"
	"errors"
	"fmt"
	"strings"
	"time"

	"backend.app/src/common/message"
	"github.com/Vaulta-Inc/go-internals/common/helpers"
	"github.com/Vaulta-Inc/go-internals/models"
	"github.com/google/uuid"
)

// CreateDirector adds a director record to the database
func (r *Repo) CreateDirector(ctx context.Context, director *models.Director) (*models.Director, error) {
	director.CreatedAt = time.Now().UTC()
	director.UpdatedAt = time.Now().UTC()
	db := r.Repo.BusinessDb.WithContext(ctx).Create(director)
	if db.Error != nil {
		r.log.Error("Basic::CreateDirector error: %v, (%v)", "", db.Error)
		if strings.Contains(db.Error.Error(), "duplicate key value") {
			return nil, errors.New("an error occurred")
		}
		return nil, message.ErrSomethingWentWrong
	}
	return director, nil
}

// GetDirector gets a single director by the set field(s)
func (r *Repo) GetDirector(ctx context.Context, filter map[string]any) (*models.Director, error) {
	var director models.Director
	db := r.Repo.BusinessDb.WithContext(ctx).Where(filter)
	db = db.Find(&director)
	if db.Error != nil {
		r.log.Error("Basic::GetDirector error: %v, (%v)", "record not found", db.Error)
		return nil, message.ErrSomethingWentWrong
	}

	// means no record was found
	if director.Id == uuid.Nil {
		return nil, message.ErrDirectorNotFound
	}

	return &director, nil
}

// GetMultipleDirectors gets multiple directors by the set field(s)
func (r *Repo) GetMultipleDirectors(ctx context.Context, filter map[string]any) ([]*models.Director, error) {
	var directors []*models.Director
	db := r.Repo.BusinessDb.WithContext(ctx).Model(&models.Director{}).Where(filter).Find(&directors)
	if db.Error != nil {
		r.log.Error("Basic::GetMultipleDirectors error: %v, (%v)", "record not found", db.Error)
		return directors, message.ErrSomethingWentWrong
	}
	return directors, nil
}

// UpdateDirectorByID updates a single director by a given id
func (r *Repo) UpdateDirectorByID(ctx context.Context, id uuid.UUID, director *models.Director) error {
	director.UpdatedAt = time.Now().UTC()
	db := r.Repo.BusinessDb.WithContext(ctx).Model(&models.Director{
		Id: id,
	}).UpdateColumns(director)
	if db.Error != nil {
		r.log.Error("Basic::UpdateBusinessByID error: %v, (%v)", "update not successful", db.Error)
		return errors.New("update not successful")
	}

	return nil
}

// UpdateMultipleDirectors updates multiple directors by a given filter
func (r *Repo) UpdateMultipleDirectors(ctx context.Context, directors []*models.Director) error {
	// start session
	tx := r.Repo.BusinessDb.Begin().WithContext(ctx)
	defer func() {
		if r := recover(); r != nil {
			tx.Rollback()
		}
	}()

	if err := tx.Error; err != nil {
		return err
	}

	for i, director := range directors {
		if err := tx.Model(&models.Director{Id: director.Id}).UpdateColumns(&director).Error; err != nil {
			r.log.Error("Basic::UpdateMultipleDirectors error: %v %v:, (%v)", "update not successful for id", i, err)
			tx.Rollback()
			return err
		}
	}

	return tx.Commit().Error
}

// UpdateMultipleBiometricUsers updates multiple biometric users by a given filter
func (r *Repo) UpdateMultipleBiometricUsers(ctx context.Context, biometricUsers []*models.BiometricsUser) error {
	// start session
	tx := r.Repo.BusinessDb.Begin().WithContext(ctx)
	defer func() {
		if r := recover(); r != nil {
			tx.Rollback()
		}
	}()

	if err := tx.Error; err != nil {
		return err
	}

	for i, biometricUser := range biometricUsers {
		if err := tx.Model(&models.BiometricsUser{Id: biometricUser.Id}).UpdateColumns(&biometricUser).Error; err != nil {
			r.log.Error("Basic::UpdateMultipleBiometricUsers error: %v %v:, (%v)", "update not successful for id", i, err)
			tx.Rollback()
			return err
		}
	}
	return tx.Commit().Error
}

// CountDirector counts director(s) based on the query filter
func (r *Repo) CountDirector(ctx context.Context, businessId uuid.UUID, queryFilter []*models.QueryFilter) (int64, error) {
	var count int64
	db := r.Repo.BusinessDb.WithContext(ctx).Model(&models.Director{}).Where("business_id = ?", businessId)
	for _, query := range queryFilter {
		db = db.Where(fmt.Sprintf("%s %s ?", query.Field, query.Operator), query.Value)
	}
	db = db.Count(&count)
	if db.Error != nil {
		r.log.Error("Basic::CountDirector error: %v, (%v)", "delete not successful", db.Error)
		return 0, errors.New("count not successful")
	}

	return count, nil
}

// TotalDirector get the total director(s) based on the query filter
func (r *Repo) TotalDirector(ctx context.Context, businessId uuid.UUID, field string) (float64, error) {
	var result TotalResult
	db := r.Repo.BusinessDb.WithContext(ctx).Model(&models.Director{}).Select(fmt.Sprintf("sum(%s) as total", field)).Where("business_id = ?", businessId).Scan(&result)
	if db.Error != nil {
		r.log.Error("Basic::TotalDirector error: %v, (%v)", "total count not successful", db.Error)
		return 0, errors.New("count not successful")
	}
	return result.Total, nil
}

// DeleteDirector deletes director(s) based on the set struct
func (r *Repo) DeleteDirector(ctx context.Context, director *models.Director) error {
	db := r.Repo.BusinessDb.WithContext(ctx).Model(&models.Director{}).Delete(director)
	if db.Error != nil {
		r.log.Error("Basic::DeleteDirector error: %v, (%v)", "delete not successful", db.Error)
		return errors.New("delete not successful")
	}

	return nil
}

// GetAllDirectors gets multiple directors with pagination
func (r *Repo) GetAllDirectors(ctx context.Context, businessId uuid.UUID, query *models.APIPagingDto) (*models.DirectorsResponse, error) {
	var directors []*models.Director
	var count, queryCount int64
	query, _ = getPaginationInfo(query)

	isFirstPage := query.Cursor == ""
	pointsNext := false

	db := r.Repo.BusinessDb.WithContext(ctx).Model(&models.Director{}).Where("business_id = ?", businessId)
	filters := getFilterFromQuery(query.Filter)

	if query.Cursor != "" {
		decodedCursor, err := helpers.DecodeCursor(query.Cursor)
		if err != nil {
			return nil, err
		}
		pointsNext = decodedCursor["points_next"] == true
		operator, order := getPaginationOperator(pointsNext, query.Direction)
		whereStr := fmt.Sprintf("(created_at %s ? OR (created_at = ? AND id %s ?))", operator, operator)
		db = db.Where(whereStr, decodedCursor["created_at"], decodedCursor["created_at"], decodedCursor["id"])
		if order != "" {
			query.Direction = order
		}
	}

	db = buildWhere(db, query.Logic, filters)
	// then do counting of all
	db.Count(&count)

	db = db.Limit(query.Limit + 1).
		Order(fmt.Sprintf("directors.%s %s", query.Sort, query.Direction)).
		Find(&directors)
	db.Count(&queryCount)
	if db.Error != nil {
		r.log.Error("Basic::GetAll error: %v, (%v)", "record not found", db.Error)
		return nil, message.ErrSomethingWentWrong
	}

	hasPagination := len(directors) > query.Limit
	if hasPagination {
		directors = directors[:query.Limit]
	}

	if !isFirstPage && !pointsNext {
		directors = helpers.Reverse(directors)
	}
	var cursorData CursorData
	query.Limit = len(directors)
	if query.Limit > 0 {
		cursorData.FirstId = directors[0].Id.String()
		cursorData.LastId = directors[query.Limit-1].Id.String()
		cursorData.FirstCreatedAt = directors[0].CreatedAt
		cursorData.LastCreatedAt = directors[query.Limit-1].CreatedAt
	}

	pageInfo := calculatePagination(isFirstPage, hasPagination, cursorData, pointsNext)
	pagingInfo := getPagingInfo(query, int(count))
	pagingInfo.NextCursor = pageInfo.NextCursor
	pagingInfo.PreviousCursor = pageInfo.PrevCursor

	return &models.DirectorsResponse{
		Directors: directors,
		PageInfo:  pagingInfo,
	}, nil

}
