package repo

import (
	"context"
	"errors"
	"fmt"

	"github.com/Vaulta-Inc/go-internals/common/helpers"
	"github.com/Vaulta-Inc/go-internals/models"
)

// GetAllFees gets multiple fees with pagination
func (r *Repo) GetAllFees(ctx context.Context, query *models.APIPagingDto) (*models.FeesResponse, error) {
	var fees []*models.Fee
	var queryCount int64
	queryInfo, _ := getPaginationInfo(query)

	isFirstPage := query.Cursor == ""
	pointsNext := false

	db := r.Repo.BusinessDb.WithContext(ctx).Model(&models.Fee{})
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

	db = db.Limit(queryInfo.Limit + 1).
		Order(fmt.Sprintf("fees.%s %s", queryInfo.Sort, queryInfo.Direction)).
		Find(&fees)
	db.Count(&queryCount)
	if db.Error != nil {
		r.log.Error("Basic::GetAllFees error: %v, (%v)", "record not found", db.Error)
		return nil, errors.New("record not found")
	}

	hasPagination := len(fees) > queryInfo.Limit
	if hasPagination {
		fees = fees[:queryInfo.Limit]
	}

	if !isFirstPage && !pointsNext {
		fees = helpers.Reverse(fees)
	}
	var cursorData CursorData
	query.Limit = len(fees)
	if query.Limit > 0 {
		cursorData.FirstId = fees[0].Id.String()
		cursorData.LastId = fees[query.Limit-1].Id.String()
		cursorData.FirstCreatedAt = fees[0].CreatedAt
		cursorData.LastCreatedAt = fees[query.Limit-1].CreatedAt
	}

	pageInfo := calculatePagination(isFirstPage, hasPagination, cursorData, pointsNext)
	pagingInfo := getPagingInfo(queryInfo, int(queryCount))
	pagingInfo.NextCursor = pageInfo.NextCursor
	pagingInfo.PreviousCursor = pageInfo.PrevCursor

	return &models.FeesResponse{
		Fees:     fees,
		PageInfo: pagingInfo,
	}, nil

}
