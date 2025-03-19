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
		return nil, message.ErrRoleNotFound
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

// GetAllBusinesses gets multiple businesses with pagination
func (r *Repo) GetAllBusinesses(ctx context.Context, query *models.APIPagingDto) (*models.BusinessesResponse, error) {
	var businesses []*models.Business
	var count, queryCount int64
	queryInfo, _ := getPaginationInfo(query)

	isFirstPage := query.Cursor == ""
	pointsNext := false

	db := r.Repo.BusinessDb.WithContext(ctx).Model(&models.Business{}).Where(businesses)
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

	for _, filter := range filters {
		db = db.Where(fmt.Sprintf("%s %s ?", filter.field, filter.condition), filter.value)
	}
	// then do counting of all
	db.Count(&count)

	db = db.Limit(queryInfo.Limit + 1).
		Order(fmt.Sprintf("businesses.%s %s", queryInfo.Sort, queryInfo.Direction)).
		Find(&businesses)
	db.Count(&queryCount)
	if db.Error != nil {
		r.log.Error("Basic::GetAll error: %v, (%v)", "record not found", db.Error)
		return nil, errors.New("record not found")
	}

	hasPagination := len(businesses) > queryInfo.Limit
	if hasPagination {
		businesses = businesses[:queryInfo.Limit]
	}

	if !isFirstPage && !pointsNext {
		businesses = helpers.Reverse(businesses)
	}
	var cursorData CursorData
	query.Limit = len(businesses)
	if query.Limit > 0 {
		cursorData.FirstId = businesses[0].Id.String()
		cursorData.LastId = businesses[query.Limit-1].Id.String()
		cursorData.FirstCreatedAt = businesses[0].CreatedAt
		cursorData.LastCreatedAt = businesses[query.Limit-1].CreatedAt
	}

	pageInfo := calculatePagination(isFirstPage, hasPagination, cursorData, pointsNext)
	pagingInfo := getPagingInfo(queryInfo, int(count))
	pagingInfo.NextCursor = pageInfo.NextCursor
	pagingInfo.PreviousCursor = pageInfo.PrevCursor

	return &models.BusinessesResponse{
		Businesses: businesses,
		PageInfo:   pagingInfo,
	}, nil

}
