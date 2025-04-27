package repo

import (
	"context"
	"errors"
	"fmt"
	"strings"
	"time"

	"github.com/google/uuid"

	"backend.app/src/common/message"
	"github.com/Vaulta-Inc/go-internals/common/helpers"
	"github.com/Vaulta-Inc/go-internals/models"
)

// CreateProcessorData adds a processor data record to the database
func (r *Repo) CreateProcessorData(ctx context.Context, processorData *models.ProcessorData) (*models.ProcessorData, error) {
	now := time.Now().UTC()
	processorData.CreatedAt = now
	db := r.Repo.BusinessDb.WithContext(ctx).Create(processorData)
	if db.Error != nil {
		r.log.Error("Basic::CreateProcessorData error: %v, (%v)", "", db.Error)
		if strings.Contains(db.Error.Error(), "duplicate key value") {
			return nil, errors.New("an error occurred")
		}
		return nil, errors.New("an error occurred")
	}
	return processorData, nil
}

// GetProcessorData gets a single processor data by the set field(s)
func (r *Repo) GetProcessorData(ctx context.Context, filter map[string]interface{}) (*models.ProcessorData, error) {
	var processorData models.ProcessorData
	db := r.Repo.BusinessDb.WithContext(ctx).Where(filter).Find(&processorData)
	if db.Error != nil {
		r.log.Error("Basic::GetProcessorData error: %v, (%v)", "record not found", db.Error)
		return &processorData, errors.New("something went wrong")
	}

	// means no record was found
	if processorData.Id == uuid.Nil {
		return nil, message.ErrProcessorDataNotFound
	}

	return &processorData, nil
}

// GetAllProcessorData gets multiple processor data with pagination
func (r *Repo) GetAllProcessorData(ctx context.Context, businessId uuid.UUID, query *models.APIPagingDto) (*models.ProcessorDataResponse, error) {
	var processorData []*models.ProcessorData
	var count, queryCount int64
	queryInfo, _ := getPaginationInfo(query)

	isFirstPage := query.Cursor == ""
	pointsNext := false

	db := r.Repo.BusinessDb.WithContext(ctx).Model(&models.ProcessorData{}).Where("business_id = ?", businessId)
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

	db = db.Limit(queryInfo.Limit + 1).
		Order(fmt.Sprintf("processor_data.%s %s", queryInfo.Sort, queryInfo.Direction)).
		Find(&processorData)
	db.Count(&queryCount)
	if db.Error != nil {
		r.log.Error("Basic::GetAllProcessorData error: %v, (%v)", "record not found", db.Error)
		return nil, errors.New("record not found")
	}

	hasPagination := len(processorData) > queryInfo.Limit
	if hasPagination {
		processorData = processorData[:queryInfo.Limit]
	}

	if !isFirstPage && !pointsNext {
		processorData = helpers.Reverse(processorData)
	}
	var cursorData CursorData
	query.Limit = len(processorData)
	if query.Limit > 0 {
		cursorData.FirstId = processorData[0].Id.String()
		cursorData.LastId = processorData[query.Limit-1].Id.String()
		cursorData.FirstCreatedAt = processorData[0].CreatedAt
		cursorData.LastCreatedAt = processorData[query.Limit-1].CreatedAt
	}

	pageInfo := calculatePagination(isFirstPage, hasPagination, cursorData, pointsNext)
	pagingInfo := getPagingInfo(queryInfo, int(count))
	pagingInfo.NextCursor = pageInfo.NextCursor
	pagingInfo.PreviousCursor = pageInfo.PrevCursor

	return &models.ProcessorDataResponse{
		Data:     processorData,
		PageInfo: pagingInfo,
	}, nil

}
