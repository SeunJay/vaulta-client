package repo

import (
	"context"
	"errors"
	"fmt"
	"strings"
	"time"

	"backend.app/src/model"
	"github.com/Vaulta-Inc/go-internals/common/helpers"
	"github.com/Vaulta-Inc/go-internals/models"
)

// CreateAuditLog adds a new audit log record to the database
func (r *Repo) CreateAuditLog(ctx context.Context, auditLog *model.AuditLog) (*model.AuditLog, error) {
	auditLog.CreatedAt = time.Now().UTC()

	db := r.Repo.BusinessDb.WithContext(ctx).Create(auditLog)
	if db.Error != nil {
		r.log.Error("Basic::CreateAuditLog error: %v, (%v)", "", db.Error)
		if strings.Contains(db.Error.Error(), "duplicate key value") {
			return nil, errors.New("an error occurred")
		}
		return nil, errors.New("an error occurred")
	}
	return auditLog, nil
}

// GetAllAuditLogs gets multiple audit logs with pagination
func (r *Repo) GetAllAuditLogs(ctx context.Context, user *models.User, query *models.APIPagingDto) (*model.AuditLogsResponse, error) {
	var auditLogs []*model.AuditLog
	var count, queryCount int64
	queryInfo, _ := getPaginationInfo(query)

	isFirstPage := query.Cursor == ""
	pointsNext := false

	db := r.Repo.BusinessDb.WithContext(ctx).Model(&models.AuditLog{}).Where("business_id = ?", user.BusinessId)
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
		Order(fmt.Sprintf("audit_logs.%s %s", queryInfo.Sort, queryInfo.Direction)).
		Find(&auditLogs)
	db.Count(&queryCount)
	if db.Error != nil {
		r.log.Error("Basic::GetAll error: %v, (%v)", "record not found", db.Error)
		return nil, errors.New("record not found")
	}

	hasPagination := len(auditLogs) > queryInfo.Limit
	if hasPagination {
		auditLogs = auditLogs[:queryInfo.Limit]
	}

	if !isFirstPage && !pointsNext {
		auditLogs = helpers.Reverse(auditLogs)
	}
	var cursorData CursorData
	query.Limit = len(auditLogs)
	if query.Limit > 0 {
		cursorData.FirstId = auditLogs[0].Id.String()
		cursorData.LastId = auditLogs[query.Limit-1].Id.String()
		cursorData.FirstCreatedAt = auditLogs[0].CreatedAt
		cursorData.LastCreatedAt = auditLogs[query.Limit-1].CreatedAt
	}

	pageInfo := calculatePagination(isFirstPage, hasPagination, cursorData, pointsNext)
	pagingInfo := getPagingInfo(queryInfo, int(count))
	pagingInfo.NextCursor = pageInfo.NextCursor
	pagingInfo.PreviousCursor = pageInfo.PrevCursor

	return &model.AuditLogsResponse{
		AuditLogs: auditLogs,
		PageInfo:  pagingInfo,
	}, nil

}
