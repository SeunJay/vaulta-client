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

// CreateRole adds a role record to the database
func (r *Repo) CreateRole(ctx context.Context, role *models.Role) (*models.Role, error) {
	role.CreatedAt = time.Now().UTC()
	role.UpdatedAt = time.Now().UTC()
	db := r.Repo.BusinessDb.WithContext(ctx).Create(role)
	if db.Error != nil {
		r.log.Error("Basic::CreateRole error: %v, (%v)", "", db.Error)
		if strings.Contains(db.Error.Error(), "duplicate key value") {
			return nil, errors.New("an error occurred")
		}
		return nil, errors.New("an error occurred")
	}
	return role, nil
}

// GetRole gets a single role by the set field(s)
func (r *Repo) GetRole(ctx context.Context, filter map[string]interface{}) (*models.Role, error) {
	var role models.Role
	db := r.Repo.BusinessDb.WithContext(ctx).Where(filter).Find(&role)
	if db.Error != nil {
		r.log.Error("Basic::GetRole error: %v, (%v)", "record not found", db.Error)
		return &role, errors.New("something went wrong")
	}

	// means no record was found
	if role.Id == uuid.Nil {
		return nil, message.ErrRoleNotFound
	}
	role.PermissionData = role.TransformPermissions()
	return &role, nil
}

// UpdateRoleByID updates a single role by a given id
func (r *Repo) UpdateRoleByID(ctx context.Context, id uuid.UUID, role *models.Role) error {
	role.UpdatedAt = time.Now().UTC()
	db := r.Repo.BusinessDb.WithContext(ctx).Model(&models.Role{
		Id: id,
	}).UpdateColumns(role)
	if db.Error != nil {
		r.log.Error("Basic::UpdateRoleByID error: %v, (%v)", "update not successful", db.Error)
		return errors.New("update not successful")
	}

	return nil
}

// DeleteRole deletes role(s) based on the set struct
func (r *Repo) DeleteRole(ctx context.Context, role *models.Role) error {
	db := r.Repo.BusinessDb.WithContext(ctx).Model(&models.Role{}).Delete(role)
	if db.Error != nil {
		r.log.Error("Basic::DeleteRole error: %v, (%v)", "delete not successful", db.Error)
		return errors.New("delete not successful")
	}

	return nil
}

// GetAllRoles gets multiple roles with pagination
func (r *Repo) GetAllRoles(ctx context.Context, query *models.APIPagingDto) (*models.RolesResponse, error) {
	var roles []*models.Role
	var count, queryCount int64
	queryInfo, _ := getPaginationInfo(query)

	isFirstPage := query.Cursor == ""
	pointsNext := false

	db := r.Repo.BusinessDb.WithContext(ctx).Model(&models.Role{}).Where(roles)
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
		Order(fmt.Sprintf("roles.%s %s", queryInfo.Sort, queryInfo.Direction)).
		Find(&roles)
	db.Count(&queryCount)
	if db.Error != nil {
		r.log.Error("Basic::GetAll error: %v, (%v)", "record not found", db.Error)
		return nil, errors.New("record not found")
	}

	hasPagination := len(roles) > queryInfo.Limit
	if hasPagination {
		roles = roles[:queryInfo.Limit]
	}

	if !isFirstPage && !pointsNext {
		roles = helpers.Reverse(roles)
	}
	var cursorData CursorData
	query.Limit = len(roles)
	if query.Limit > 0 {
		cursorData.FirstId = roles[0].Id.String()
		cursorData.LastId = roles[query.Limit-1].Id.String()
		cursorData.FirstCreatedAt = roles[0].CreatedAt
		cursorData.LastCreatedAt = roles[query.Limit-1].CreatedAt
	}

	pageInfo := calculatePagination(isFirstPage, hasPagination, cursorData, pointsNext)
	pagingInfo := getPagingInfo(queryInfo, int(count))
	pagingInfo.NextCursor = pageInfo.NextCursor
	pagingInfo.PreviousCursor = pageInfo.PrevCursor

	return &models.RolesResponse{
		Roles:    roles,
		PageInfo: pagingInfo,
	}, nil

}
