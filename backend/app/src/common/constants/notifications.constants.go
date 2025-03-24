package constants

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

	NotificationTemplateAdminInvitation            NotificationTemplate = "admin.invitation"
	NotificationTemplateBusinessInvitation         NotificationTemplate = "business.invitation"
	NotificationTemplateAdminInvitationAccepted    NotificationTemplate = "admin.invitation-accepted"
	NotificationTemplateConfirmLoginToken          NotificationTemplate = "admin.confirm-login-token"
	NotificationTemplateConfirmEmail               NotificationTemplate = "confirm-email"
	NotificationTemplatePasswordReset              NotificationTemplate = "password-reset"
	NotificationTemplateSavingsAccountActivated    NotificationTemplate = "account.activated"
	NotificationTemplateTransactionCompleted       NotificationTemplate = "transaction.completed"
	NotificationTemplateSlackInfo                  NotificationTemplate = "slack.info"
	NotificationTemplateSlackError                 NotificationTemplate = "slack.error"
	NotificationTemplateSlackAlert                 NotificationTemplate = "slack.alert"
	NotificationTemplateBiometricsVerificationSent NotificationTemplate = "kyb.biometrics-verification-sent"

	NotificationStatusSent      NotificationStatus = "sent"
	NotificationStatusRead      NotificationStatus = "read"
	NotificationStatusDelivered NotificationStatus = "delivered"
)

func (n NotificationTemplate) GetMap() map[NotificationTemplate][]NotificationChannel {
	return map[NotificationTemplate][]NotificationChannel{
		NotificationTemplateAdminInvitation:            {NotificationChannelEmail},
		NotificationTemplateBusinessInvitation:         {NotificationChannelEmail},
		NotificationTemplateBiometricsVerificationSent: {NotificationChannelEmail},
		NotificationTemplateAdminInvitationAccepted:    {NotificationChannelEmail},
		NotificationTemplateConfirmLoginToken:          {NotificationChannelSlack},
		NotificationTemplatePasswordReset:              {NotificationChannelEmail},
		NotificationTemplateConfirmEmail:               {NotificationChannelEmail},
		NotificationTemplateSlackInfo:                  {NotificationChannelSlack},
		NotificationTemplateSlackAlert:                 {NotificationChannelSlack},
		NotificationTemplateSlackError:                 {NotificationChannelSlack},
		NotificationTemplateTransactionCompleted:       {NotificationChannelEmail, NotificationChannelPush},
	}
}

func (n NotificationTemplate) String() string {
	return string(n)
}
