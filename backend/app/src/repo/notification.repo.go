package repo

import (
	"context"
	"errors"
	"fmt"
	"strings"
	"time"

	"backend.app/src/common/message"
	"github.com/Vaulta-Inc/go-internals/models"

	"github.com/google/uuid"
	"github.com/rs/zerolog/log"
)

func (r *Repo) CreateNotification(ctx context.Context, notification *models.Notification) (*models.Notification, error) {
	notification.CreatedAt = time.Now().UTC()
	notification.UpdatedAt = time.Now().UTC()

	db := r.Repo.BusinessDb.WithContext(ctx).Create(notification)
	if db.Error != nil {
		log.Err(db.Error).Msgf("Basic::CreateNotification error: %v, (%v)", "", db.Error)
		if strings.Contains(db.Error.Error(), "duplicate key value") {
			return nil, errors.New("an error occurred")
		}
		return nil, errors.New("an error occurred")
	}
	return notification, nil
}

func (r *Repo) GetNotification(ctx context.Context, filter map[string]interface{}) (*models.Notification, error) {
	var notification models.Notification
	db := r.Repo.BusinessDb.WithContext(ctx).Where(filter).Find(&notification)
	if db.Error != nil {
		log.Err(db.Error).Msgf("Basic::GetNotification error: %v, (%v)", "record not found", db.Error)
		return &notification, errors.New("something went wrong")
	}

	// means no record was found
	if notification.Id == uuid.Nil {
		return nil, message.ErrMoneyOrderNotFound
	}
	return &notification, nil
}
func (r *Repo) UpdateNotificationByID(ctx context.Context, id uuid.UUID, notification map[string]interface{}) error {
	notification["updated_at"] = time.Now().UTC()
	db := r.Repo.BusinessDb.WithContext(ctx).Model(&models.Notification{
		Id: id,
	}).UpdateColumns(notification)
	if db.Error != nil {
		log.Err(db.Error).Msgf("Basic::UpdateNotificationByID error: %v, (%v)", "update not successful", db.Error)
		return errors.New("update not successful")
	}

	return nil
}

func (r *Repo) UpdateManyNotificationsByID(ctx context.Context, ids []string, notification map[string]interface{}) error {
	db := r.Repo.BusinessDb.WithContext(ctx).Model(&models.Notification{}).UpdateColumns(notification).Where("id IN ?", ids)
	if db.Error != nil {
		log.Err(db.Error).Msgf("Basic::UpdateManyNotificationsByID error: %v, (%v)", "update not successful", db.Error)
		return errors.New("update not successful")
	}

	return nil
}

func (r *Repo) GetAllNotifications(ctx context.Context, query *models.APIPagingDto, userId uuid.UUID) (*models.NotificationsResponse, error) {
	var notifications []*models.Notification
	var count, queryCount int64
	queryInfo, offset := getPaginationInfo(query)

	db := r.Repo.BusinessDb.WithContext(ctx).Model(&models.Notification{}).Where("owner_id = ?", userId)
	filters := getFilterFromQuery(query.Filter)
	for _, filter := range filters {
		db = db.Where(fmt.Sprintf("%s %s ?", filter.field, filter.condition), filter.value)
	}
	// then do counting of all
	db.Count(&count)

	if queryInfo.Limit > 0 {
		db = db.Offset(offset).Limit(queryInfo.Limit)
	}

	db = db.Order(fmt.Sprintf("notifications.%s %s", queryInfo.Sort, queryInfo.Direction)).
		Find(&notifications)
	db.Count(&queryCount)

	if db.Error != nil {
		log.Err(db.Error).Msgf("Basic::GetAll error: %v, (%v)", "record not found", db.Error)
		return nil, errors.New("record not found")
	}

	pagingInfo := getPagingInfo(queryInfo, int(count))

	return &models.NotificationsResponse{
		Notifications: notifications,
		PageInfo:      pagingInfo,
	}, nil

}
