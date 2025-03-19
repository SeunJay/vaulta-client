package dtos

import (
	"database/sql/driver"
	"encoding/json"
	"errors"
	"time"

	"github.com/Vaulta-Inc/go-internals/models"
	"github.com/google/uuid"
)

type (
	NotificationTitle    string
	NotificationChannel  string
	NotificationTemplate string
	NotificationStatus   string
)

const (
	NotificationChannelEmail NotificationChannel = "email"
	NotificationChannelSMS   NotificationChannel = "sms"
	NotificationChannelPush  NotificationChannel = "push"
	NotificationChannelSlack NotificationChannel = "slack"

	NotificationTemplateAdminInvitation         NotificationTemplate = "admin.invitation"
	NotificationTemplateAdminInvitationAccepted NotificationTemplate = "admin.invitation-accepted"
	NotificationTemplateConfirmLoginToken       NotificationTemplate = "admin.confirm-login-token"
	NotificationTemplateConfirmEmail            NotificationTemplate = "confirm-email"
	NotificationTemplatePasswordReset           NotificationTemplate = "password-reset"
	NotificationTemplateSavingsAccountActivated NotificationTemplate = "account.activated"
	NotificationTemplateTransactionCompleted    NotificationTemplate = "transaction.completed"
	NotificationTemplateSlackInfo               NotificationTemplate = "slack.info"
	NotificationTemplateSlackError              NotificationTemplate = "slack.error"
	NotificationTemplateSlackAlert              NotificationTemplate = "slack.alert"

	NotificationStatusSent      NotificationStatus = "sent"
	NotificationStatusRead      NotificationStatus = "read"
	NotificationStatusDelivered NotificationStatus = "delivered"
)

type Notification struct {
	Id               uuid.UUID            `json:"id" gorm:"column:id;PRIMARY_KEY;type:uuid;default:gen_random_uuid()"`
	Owner            string               `json:"owner,omitempty"`
	OwnerId          uuid.UUID            `json:"owner_id,omitempty"`
	Status           string               `json:"status,omitempty"`
	Template         string               `json:"template"`
	NotificationType string               `json:"notification_type"`
	Content          string               `json:"content"`
	Title            string               `json:"title"`
	MetaData         NotificationMetaData `json:"meta_data,omitempty"`
	CreatedAt        time.Time            `json:"created_at,omitempty"`
	UpdatedAt        time.Time            `json:"updated_at,omitempty"`
}

type NotificationMetaData struct {
	Action    string    `json:"action,omitempty"`
	ObjectRef string    `json:"object_ref,omitempty"`
	ObjectId  uuid.UUID `json:"object_id,omitempty"`
}

type NotificationsResponse struct {
	Notifications []*Notification       `json:"notifications"`
	PageInfo      models.PaginationInfo `json:"pageInfo"`
}
type NotificationUser struct {
	Name    string
	Email   string
	Phone   string
	PushId  string
	SlackId string
}

type ReadAllNotificationsDto struct {
	NotificationIds []string `json:"notification_ids" validate:"gt=0,dive,is_uuid"`
}

func (n NotificationTemplate) GetMap() map[NotificationTemplate][]NotificationChannel {
	return map[NotificationTemplate][]NotificationChannel{
		NotificationTemplateAdminInvitation:         {NotificationChannelEmail},
		NotificationTemplateAdminInvitationAccepted: {NotificationChannelEmail},
		NotificationTemplateConfirmLoginToken:       {NotificationChannelSlack},
		NotificationTemplatePasswordReset:           {NotificationChannelEmail},
		NotificationTemplateConfirmEmail:            {NotificationChannelEmail},
		NotificationTemplateSlackInfo:               {NotificationChannelSlack},
		NotificationTemplateSlackAlert:              {NotificationChannelSlack},
		NotificationTemplateSlackError:              {NotificationChannelSlack},
		NotificationTemplateTransactionCompleted:    {NotificationChannelEmail, NotificationChannelPush},
	}
}

type NotificationOpts struct {
	Title            string    `json:"title,omitempty"`
	Message          string    `json:"message"`
	NotificationType string    `json:"notification_type"`
	Action           string    `json:"action,omitempty"`
	ObjectRef        string    `json:"object_ref,omitempty"`
	ObjectId         uuid.UUID `json:"object_id,omitempty"`
}

type NotificationJob struct {
	From     string                 `json:"fromEmail,omitempty"`
	To       []string               `json:"toEmail,omitempty"`
	FromName string                 `json:"fromName,omitempty"`
	CcEmails []string               `json:"cc,omitempty"`
	Template NotificationTemplate   `json:"template,omitempty"`
	Content  map[string]interface{} `json:"content,omitempty"`
}

func (n NotificationMetaData) Value() (driver.Value, error) {
	return json.Marshal(n)
}

func (n *NotificationMetaData) Scan(value interface{}) error {
	b, ok := value.([]byte)
	if !ok {
		return errors.New("type assertion to byte failed")
	}

	return json.Unmarshal(b, &n)
}
