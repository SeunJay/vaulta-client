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

// CreateEntityWithShares adds an entity with shares greater than 25% record to the database
func (r *Repo) CreateEntityWithShares(ctx context.Context, entity *models.EntityWithShares) (*models.EntityWithShares, error) {
	entity.CreatedAt = time.Now().UTC()
	entity.UpdatedAt = time.Now().UTC()
	db := r.Repo.BusinessDb.WithContext(ctx).Table("entities_with_shares").Create(entity)
	if db.Error != nil {
		r.log.Error("Basic::CreateEntityWithShares error: %v, (%v)", "", db.Error)
		if strings.Contains(db.Error.Error(), "duplicate key value") {
			return nil, errors.New("an error occurred")
		}
		return nil, errors.New("an error occurred")
	}
	return entity, nil
}

// GetEntityWithShares gets a single entity by the set field(s)
func (r *Repo) GetEntityWithShares(ctx context.Context, filter map[string]interface{}) (*models.EntityWithShares, error) {
	var entity models.EntityWithShares
	db := r.Repo.BusinessDb.WithContext(ctx).Table("entities_with_shares").Where(filter)
	db = db.Find(&entity)
	if db.Error != nil {
		r.log.Error("Basic::GetEntityWithShares error: %v, (%v)", "record not found", db.Error)
		return &entity, errors.New("something went wrong")
	}

	// means no record was found
	if entity.Id == uuid.Nil {
		return nil, message.ErrEntityNotFound
	}

	return &entity, nil
}

// GetMultipleEntities gets multiple entities by the set field(s)
func (r *Repo) GetMultipleEntities(ctx context.Context, filter map[string]interface{}) ([]*models.EntityWithShares, error) {
	var entities []*models.EntityWithShares
	db := r.Repo.BusinessDb.WithContext(ctx).Table("entities_with_shares").Where(filter).Find(&entities)
	if db.Error != nil {
		r.log.Error("Basic::GetMultipleEntities error: %v, (%v)", "record not found", db.Error)
		return entities, errors.New("something went wrong")
	}
	return entities, nil
}

// UpdateEntityWithSharesByID updates a single entities with shares by a given id
func (r *Repo) UpdateEntityWithSharesByID(ctx context.Context, id uuid.UUID, entity *models.EntityWithShares) error {
	entity.UpdatedAt = time.Now().UTC()
	db := r.Repo.BusinessDb.WithContext(ctx).Table("entities_with_shares").Model(&models.EntityWithShares{
		Id: id,
	}).UpdateColumns(entity)
	if db.Error != nil {
		r.log.Error("Basic::UpdateEntityWithSharesByID error: %v, (%v)", "update not successful", db.Error)
		return errors.New("update not successful")
	}

	return nil
}

// TotalEntityWithShares get the total entity(s) based on the query filter
func (r *Repo) TotalEntityWithShares(ctx context.Context, field string, businessId uuid.UUID) (float64, error) {
	var result TotalResult
	db := r.Repo.BusinessDb.WithContext(ctx).Table("entities_with_shares").Select(fmt.Sprintf("sum(%s) as total", field)).Where("business_id = ?", businessId).Scan(&result)
	if db.Error != nil {
		r.log.Error("Basic::TotalEntityWithShares error: %v, (%v)", "total count not successful", db.Error)
		return 0, errors.New("count not successful")
	}

	return result.Total, nil
}

// DeleteEntityWithShares deletes entity(s) based on the set struct
func (r *Repo) DeleteEntityWithShares(ctx context.Context, entity *models.EntityWithShares) error {
	db := r.Repo.BusinessDb.WithContext(ctx).Table("entities_with_shares").Delete(entity)
	if db.Error != nil {
		r.log.Error("Basic::DeleteEntity error: %v, (%v)", "delete not successful", db.Error)
		return errors.New("delete not successful")
	}

	return nil
}

// CountEntities counts entity(s) based on the query filter
func (r *Repo) CountEntities(ctx context.Context, businessId uuid.UUID, queryFilter []*models.QueryFilter) (int64, error) {
	var count int64
	db := r.Repo.BusinessDb.WithContext(ctx).Table("entities_with_shares").Where("business_id = ?", businessId)
	for _, query := range queryFilter {
		db = db.Where(fmt.Sprintf("%s %s ?", query.Field, query.Operator), query.Value)
	}
	db = db.Count(&count)
	if db.Error != nil {
		r.log.Error("Basic::CountEntities error: %v, (%v)", "delete not successful", db.Error)
		return 0, errors.New("count not successful")
	}

	return count, nil
}

// GetAllEntities gets multiple entities with pagination
func (r *Repo) GetAllEntities(ctx context.Context, businessId uuid.UUID, query *models.APIPagingDto) (*models.EntityWithSharesResponse, error) {
	var entities []*models.EntityWithShares
	var count, queryCount int64
	query, _ = getPaginationInfo(query)

	isFirstPage := query.Cursor == ""
	pointsNext := false

	db := r.Repo.BusinessDb.WithContext(ctx).Where("business_id = ?", businessId).Table("entities_with_shares")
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
		Order(fmt.Sprintf("entities_with_shares.%s %s", query.Sort, query.Direction)).
		Find(&entities)
	db.Count(&queryCount)
	if db.Error != nil {
		r.log.Error("Basic::GetAll error: %v, (%v)", "record not found", db.Error)
		return nil, errors.New("record not found")
	}

	hasPagination := len(entities) > query.Limit
	if hasPagination {
		entities = entities[:query.Limit]
	}

	if !isFirstPage && !pointsNext {
		entities = helpers.Reverse(entities)
	}
	var cursorData CursorData
	query.Limit = len(entities)
	if query.Limit > 0 {
		cursorData.FirstId = entities[0].Id.String()
		cursorData.LastId = entities[query.Limit-1].Id.String()
		cursorData.FirstCreatedAt = entities[0].CreatedAt
		cursorData.LastCreatedAt = entities[query.Limit-1].CreatedAt
	}

	pageInfo := calculatePagination(isFirstPage, hasPagination, cursorData, pointsNext)
	pagingInfo := getPagingInfo(query, int(count))
	pagingInfo.NextCursor = pageInfo.NextCursor
	pagingInfo.PreviousCursor = pageInfo.PrevCursor

	return &models.EntityWithSharesResponse{
		Entities: entities,
		PageInfo: pagingInfo,
	}, nil

}
