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
	"gorm.io/datatypes"

	"github.com/google/uuid"
	"github.com/rs/zerolog/log"
)

// CreateUser adds user record to the database
func (r *Repo) CreateUser(ctx context.Context, user *models.User) (*models.User, error) {
	user.CreatedAt = time.Now().UTC()
	user.UpdatedAt = time.Now().UTC()

	db := r.Repo.BusinessDb.WithContext(ctx).Create(user)
	if db.Error != nil {
		log.Err(db.Error).Msgf("Basic::RegisterUser error: %v, (%v)", "", db.Error)
		if strings.Contains(db.Error.Error(), "duplicate key value") {
			return nil, errors.New("an error occurred")
		}
		return nil, errors.New("an error occurred")
	}
	return user, nil
}

func (r *Repo) GetUserByID(ctx context.Context, id uuid.UUID) (*models.User, error) {
	var user models.User
	db := r.Repo.BusinessDb.WithContext(ctx).Where("id = ?", id).Find(&user)
	if db.Error != nil {
		log.Err(db.Error).Msgf("Basic::GetUserByID error: %v, (%v)", "record not found", db.Error)
		return &user, errors.New("record not found")
	}
	if user.Id == uuid.Nil {
		return nil, message.ErrUserNotFound
	}
	return &user, nil
}

func (r *Repo) GetUserByEmail(ctx context.Context, email string) (*models.User, error) {
	var user models.User
	db := r.Repo.BusinessDb.WithContext(ctx).Where("email = ?", email).Find(&user)
	if db.Error != nil {
		log.Err(db.Error).Msgf("Basic::GetUserByEmail error: %v, (%v)", "record not found", db.Error)
		return &user, errors.New("something went wrong")
	}

	// means no record was found
	if user.Id == uuid.Nil {
		return nil, message.ErrUserNotFound
	}
	return &user, nil
}

func (r *Repo) GetUserFromJsonB(ctx context.Context, field, key, value string) (*models.User, error) {
	var user models.User
	db := r.Repo.BusinessDb.WithContext(ctx).Where(datatypes.JSONQuery(field).Equals(value, key)).Find(&user)
	if db.Error != nil {
		log.Err(db.Error).Msgf("Basic::GetUserFromJsonB error: %v, (%v)", "record not found", db.Error)
		return &user, errors.New("record not found")
	}
	if user.Id == uuid.Nil {
		return nil, message.ErrUserNotFound
	}
	return &user, nil
}

func (r *Repo) GetSingleUser(ctx context.Context, filter map[string]any) (*models.User, error) {
	var user models.User
	db := r.Repo.BusinessDb.WithContext(ctx).Where(filter).Find(&user)
	if db.Error != nil {
		log.Err(db.Error).Msgf("Basic::GetUserByEmail error: %v, (%v)", "record not found", db.Error)
		return &user, errors.New("something went wrong")
	}

	// means no record was found
	if user.Id == uuid.Nil {
		return nil, message.ErrUserNotFound
	}
	return &user, nil
}

func (r *Repo) UpdateUserByID(ctx context.Context, id uuid.UUID, user *models.User) error {
	user.UpdatedAt = time.Now().UTC()
	db := r.Repo.BusinessDb.WithContext(ctx).Model(&models.User{
		Id: id,
	}).UpdateColumns(user)
	if db.Error != nil {
		log.Err(db.Error).Msgf("Basic::UpdateUserByID error: %v, (%v)", "update not successful", db.Error)
		return errors.New("update not successful")
	}

	return nil
}

func (r *Repo) UpdateUserFields(ctx context.Context, id uuid.UUID, data map[string]interface{}) error {
	if len(data) != 0 {
		data["updated_at"] = helpers.PointerTime(time.Now().UTC())

		db := r.Repo.BusinessDb.WithContext(ctx).Model(&models.User{
			Id: id,
		}).UpdateColumns(data)
		if db.Error != nil {
			r.log.Error("Basic::UpdateUserFields error: %v, (%v)", "update not successful", db.Error)
			return errors.New("update not successful")
		}
	}

	return nil
}

// GetAllUsers gets multiple users with pagination
func (r *Repo) GetAllUsers(ctx context.Context, query *models.APIPagingDto) (*models.UsersResponse, error) {
	var users []*models.User
	var queryCount int64
	queryInfo, _ := getPaginationInfo(query)

	isFirstPage := query.Cursor == ""
	pointsNext := false

	db := r.Repo.BusinessDb.WithContext(ctx).Model(&models.User{}).Where(users)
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

	db = db.Limit(queryInfo.Limit + 1).
		Order(fmt.Sprintf("users.%s %s", queryInfo.Sort, queryInfo.Direction)).
		Find(&users)
	db.Count(&queryCount)
	if db.Error != nil {
		r.log.Error("Basic::GetAll error: %v, (%v)", "record not found", db.Error)
		return nil, errors.New("record not found")
	}

	hasPagination := len(users) > queryInfo.Limit
	if hasPagination {
		users = users[:queryInfo.Limit]
	}

	if !isFirstPage && !pointsNext {
		users = helpers.Reverse(users)
	}
	var cursorData CursorData
	query.Limit = len(users)
	if query.Limit > 0 {
		cursorData.FirstId = users[0].Id.String()
		cursorData.LastId = users[query.Limit-1].Id.String()
		cursorData.FirstCreatedAt = users[0].CreatedAt
		cursorData.LastCreatedAt = users[query.Limit-1].CreatedAt
	}

	pageInfo := calculatePagination(isFirstPage, hasPagination, cursorData, pointsNext)
	pagingInfo := getPagingInfo(queryInfo, int(queryCount))
	pagingInfo.NextCursor = pageInfo.NextCursor
	pagingInfo.PreviousCursor = pageInfo.PrevCursor

	return &models.UsersResponse{
		Users:    users,
		PageInfo: pagingInfo,
	}, nil

}
