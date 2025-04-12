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

// CreateDocument adds a document record to the database
func (r *Repo) CreateDocument(ctx context.Context, document *models.Document) (*models.Document, error) {
	document.CreatedAt = time.Now().UTC()
	document.UpdatedAt = time.Now().UTC()
	db := r.Repo.BusinessDb.WithContext(ctx).Create(document)
	if db.Error != nil {
		r.log.Error("Basic::CreateDocument error: %v, (%v)", "", db.Error)
		if strings.Contains(db.Error.Error(), "duplicate key value") {
			return nil, errors.New("an error occurred")
		}
		return nil, errors.New("an error occurred")
	}
	return document, nil
}

// GetDocument gets a single document by the set field(s)
func (r *Repo) GetDocument(ctx context.Context, filter map[string]any) (*models.Document, error) {
	var document models.Document
	db := r.Repo.BusinessDb.WithContext(ctx).Where(filter)
	db = db.Find(&document)
	if db.Error != nil {
		r.log.Error("Basic::GetDocument error: %v, (%v)", "record not found", db.Error)
		return nil, errors.New("something went wrong")
	}

	// means no record was found
	if document.Id == uuid.Nil {
		return nil, message.ErrDocumentNotFound
	}

	return &document, nil
}

// GetMultipleDocuments gets multiple documents by the set field(s)
func (r *Repo) GetMultipleDocuments(ctx context.Context, filter map[string]any) ([]*models.Document, error) {
	var documents []*models.Document
	db := r.Repo.BusinessDb.WithContext(ctx).Model(&models.Document{}).Where(filter).Find(&documents)
	if db.Error != nil {
		r.log.Error("Basic::GetMultipleDocuments error: %v, (%v)", "record not found", db.Error)
		return documents, errors.New("something went wrong")
	}
	return documents, nil
}

// UpdateDocumentById updates a single document by a given id
func (r *Repo) UpdateDocumentById(ctx context.Context, id uuid.UUID, document *models.Document) error {
	document.UpdatedAt = time.Now().UTC()
	db := r.Repo.BusinessDb.WithContext(ctx).Model(&models.Document{
		Id: id,
	}).UpdateColumns(document)
	if db.Error != nil {
		r.log.Error("Basic::UpdateDocumentById error: %v, (%v)", "update not successful", db.Error)
		return errors.New("update not successful")
	}

	return nil
}

// CountDocument counts document(s) based on the query filter
func (r *Repo) CountDocument(ctx context.Context, businessId uuid.UUID, queryFilter []*models.QueryFilter) (int64, error) {
	var count int64
	db := r.Repo.BusinessDb.WithContext(ctx).Model(&models.Document{}).Where("business_id = ?", businessId)
	for _, query := range queryFilter {
		db = db.Where(fmt.Sprintf("%s %s ?", query.Field, query.Operator), query.Value)
	}
	db = db.Count(&count)
	if db.Error != nil {
		r.log.Error("Basic::CountDocument error: %v, (%v)", "delete not successful", db.Error)
		return 0, errors.New("count not successful")
	}

	return count, nil
}

// GetAllDocuments gets multiple documents with pagination
func (r *Repo) GetAllDocuments(ctx context.Context, businessId uuid.UUID, query *models.APIPagingDto) (*models.DocumentsResponse, error) {
	var documents []*models.Document
	var count, queryCount int64
	query, _ = getPaginationInfo(query)

	isFirstPage := query.Cursor == ""
	pointsNext := false

	db := r.Repo.BusinessDb.WithContext(ctx).Model(&models.Document{}).Where("business_id = ?", businessId)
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
		Order(fmt.Sprintf("documents.%s %s", query.Sort, query.Direction)).
		Find(&documents)
	db.Count(&queryCount)
	if db.Error != nil {
		r.log.Error("Basic::GetAll error: %v, (%v)", "record not found", db.Error)
		return nil, errors.New("record not found")
	}

	hasPagination := len(documents) > query.Limit
	if hasPagination {
		documents = documents[:query.Limit]
	}

	if !isFirstPage && !pointsNext {
		documents = helpers.Reverse(documents)
	}
	var cursorData CursorData
	query.Limit = len(documents)
	if query.Limit > 0 {
		cursorData.FirstId = documents[0].Id.String()
		cursorData.LastId = documents[query.Limit-1].Id.String()
		cursorData.FirstCreatedAt = documents[0].CreatedAt
		cursorData.LastCreatedAt = documents[query.Limit-1].CreatedAt
	}

	pageInfo := calculatePagination(isFirstPage, hasPagination, cursorData, pointsNext)
	pagingInfo := getPagingInfo(query, int(count))
	pagingInfo.NextCursor = pageInfo.NextCursor
	pagingInfo.PreviousCursor = pageInfo.PrevCursor

	return &models.DocumentsResponse{
		Documents: documents,
		PageInfo:  pagingInfo,
	}, nil

}
