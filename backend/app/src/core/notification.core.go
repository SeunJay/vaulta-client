package core

import (
	"context"
	"errors"
	"time"

	"backend.app/src/common/constant"
	"github.com/Vaulta-Inc/go-internals/common/helpers"
	"github.com/Vaulta-Inc/go-internals/models"

	"github.com/google/uuid"
)

// func (c *Core) CreateAndSendNotification(ctx context.Context, user *models.NotificationUser, template models.NotificationTemplate, content map[string]interface{}, opts ...models.NotificationOpts) error {
// 	// create notification
// 	notification := models.Notification{
// 		Owner:    string(constants.OwnerTypeUser),
// 		//OwnerId:  user.Id,
// 		Status:   string(models.NotificationStatusSent),
// 		Template: string(template),
// 	}
// 	if len(opts) > 0 {
// 		notification.Content = opts[0].Message
// 		notification.Title = opts[0].Title
// 		notification.NotificationType = opts[0].NotificationType
// 		notification.MetaData = models.NotificationMetaData{
// 			Action:    opts[0].Action,
// 			ObjectRef: opts[0].ObjectRef,
// 			ObjectId:  opts[0].ObjectId,
// 		}
// 	}

// 	_, err := c.repo.CreateNotification(ctx, &notification)
// 	if err != nil {
// 		return err
// 	}

// 	return c.SendNotification(ctx, user, template, content, opts...)
// }

// get all notifications
func (c *Core) GetAllNotifications(ctx context.Context, user *models.User, query *models.APIPagingDto) (*models.NotificationsResponse, error) {
	return c.repo.GetAllNotifications(ctx, query, user.Id)
}

// read notifications
func (c *Core) ReadNotification(ctx context.Context, user *models.User, notificationId uuid.UUID) error {
	notification, err := c.repo.GetNotification(ctx, helpers.Map{"id": notificationId, "owner_id": user.Id})
	if err != nil {
		return err
	}
	if notification.Status == string(models.NotificationStatusRead) {
		return errors.New("notification already read")
	}
	return c.repo.UpdateNotificationByID(ctx, notificationId, helpers.Map{"status": models.NotificationStatusRead})
}

// read all notifications
func (c *Core) ReadAllNotifications(ctx context.Context, data *models.ReadAllNotificationsDto, user *models.User) error {
	ids := helpers.RemoveDuplicates(data.NotificationIds)
	return c.repo.UpdateManyNotificationsByID(ctx, ids, helpers.Map{
		"status":     models.NotificationStatusRead,
		"updated_at": time.Now().UTC(),
		"owner_id":   user.Id,
	})
}

func (c *Core) SendNotification(ctx context.Context, user *models.NotificationUser, template constant.NotificationTemplate, content map[string]interface{}, opts ...models.NotificationOpts) error {
	var errString string
	var err error
	t := new(constant.NotificationTemplate)
	// extract channels from template
	channels := t.GetMap()[template]

	for _, channel := range channels {
		if channel == constant.NotificationChannelEmail {
			err = c.sendEmail(user, template, content)
			if err != nil {
				errString = err.Error()
			}
		}

		// if channel == models.NotificationChannelSMS {
		// 	err = c.sendSms(user, template, content)
		// 	if err != nil {
		// 		errString = fmt.Sprintf("%s \n %s", errString, err.Error())
		// 	}
		// }

		if channel == constant.NotificationChannelSlack {
			// TODO !!! Integrate slack
			return nil
			// err = c.sendPush(user, template, content)
			// if err != nil {
			// 	errString = fmt.Sprintf("%s \n %s", errString, err.Error())
			// }
		}

	}
	if errString != "" {
		return errors.New(errString)
	}
	return nil
}

func (c *Core) sendEmail(user *models.NotificationUser, template constant.NotificationTemplate, content map[string]interface{}) error {
	// provider would later be set to be dynamic
	provider := "postmark"

	// build notification job
	job := models.NotificationJob{
		From:     "hello@usevaulta.com",
		To:       []string{user.Email},
		Template: string(template),
		Content:  content,
	}
	return c.emailService[provider].SendEmail(job)
}

// func (c *Core) sendSms(user *models.NotificationUser, template models.NotificationTemplate, content map[string]interface{}) error {
// 	// provider would later be set to be dynamic
// 	provider := "termii"

// 	// build notification job
// 	job := models.NotificationJob{
// 		To:       []string{""},
// 		Template: template,
// 		Content:  content,
// 	}
// 	err := c.smsService[provider].SendSMS(job)
// 	if err != nil {
// 		return err
// 	}
// 	return nil

// }
