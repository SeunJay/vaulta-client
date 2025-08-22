package constant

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

	NotificationTemplateUserInvitation                  NotificationTemplate = "user.invitation"
	NotificationTemplateAccountActivated                NotificationTemplate = "account.activated"
	NotificationTemplateBusinessInvitation              NotificationTemplate = "business.invitation"
	NotificationTemplateUserInvitationAccepted          NotificationTemplate = "user.invitation-accepted"
	NotificationTemplateConfirmLoginToken               NotificationTemplate = "admin.confirm-login-token"
	NotificationTemplateConfirmEmail                    NotificationTemplate = "business.confirm-email"
	NotificationTemplateEmailConfirmed                  NotificationTemplate = "business.email-confirmed"
	NotificationTemplatePasswordReset                   NotificationTemplate = "password.reset"
	NotificationTemplatePasswordResetSuccessful         NotificationTemplate = "password.reset-successful"
	NotificationTemplateSavingsAccountActivated         NotificationTemplate = "account.activated"
	NotificationTemplateTransactionAccountFunding       NotificationTemplate = "transaction.account-funding"
	NotificationTemplateTransactionSwapCurrency         NotificationTemplate = "transaction.swap-currency"
	NotificationTemplateTransactionPayout               NotificationTemplate = "transaction.payout"
	NotificationTemplateSlackInfo                       NotificationTemplate = "slack.info"
	NotificationTemplateSlackError                      NotificationTemplate = "slack.error"
	NotificationTemplateSlackAlert                      NotificationTemplate = "slack.alert"
	NotificationTemplateBiometricsVerificationCompleted NotificationTemplate = "kyb.biometrics-verification-completed"
	NotificationTemplateBusinessVerificationCompleted   NotificationTemplate = "kyb.business-verification-completed"
	NotificationTemplateDirectorVerificationCompleted   NotificationTemplate = "kyb.director-verification-completed"
	NotificationTemplateCryptoTransactionTransfer       NotificationTemplate = "transaction.crypto-transfer"
	NotificationTemplateSlackNexusEvents                NotificationTemplate = "slack.nexus-events"
	NotificationTemplateInitiateReset2FA                NotificationTemplate = "settings.initiate-reset-2fa"
	NotificationTemplateInstantFXTransactionRequested   NotificationTemplate = "transaction.instant-fx-requested"
	NotificationTemplateInstantFXTransactionCompleted   NotificationTemplate = "transaction.instant-fx-completed"

	NotificationTemplateBiometricsVerificationSent NotificationTemplate = "kyb.biometrics-verification-sent"

	NotificationStatusSent      NotificationStatus = "sent"
	NotificationStatusRead      NotificationStatus = "read"
	NotificationStatusDelivered NotificationStatus = "delivered"
)

func (n NotificationTemplate) GetMap() map[NotificationTemplate][]NotificationChannel {
	return map[NotificationTemplate][]NotificationChannel{
		NotificationTemplateUserInvitation:                  {NotificationChannelEmail},
		NotificationTemplateBusinessInvitation:              {NotificationChannelEmail},
		NotificationTemplateBiometricsVerificationSent:      {NotificationChannelEmail},
		NotificationTemplateUserInvitationAccepted:          {NotificationChannelEmail},
		NotificationTemplateConfirmLoginToken:               {NotificationChannelSlack},
		NotificationTemplatePasswordReset:                   {NotificationChannelEmail},
		NotificationTemplateConfirmEmail:                    {NotificationChannelEmail},
		NotificationTemplateEmailConfirmed:                  {NotificationChannelEmail},
		NotificationTemplateBiometricsVerificationCompleted: {NotificationChannelEmail},
		NotificationTemplateAccountActivated:                {NotificationChannelEmail},
		NotificationTemplateDirectorVerificationCompleted:   {NotificationChannelEmail},
		NotificationTemplateBusinessVerificationCompleted:   {NotificationChannelEmail},
		NotificationTemplatePasswordResetSuccessful:         {NotificationChannelEmail},
		NotificationTemplateSlackInfo:                       {NotificationChannelSlack},
		NotificationTemplateSlackAlert:                      {NotificationChannelSlack},
		NotificationTemplateSlackError:                      {NotificationChannelSlack},
		NotificationTemplateSlackNexusEvents:                {NotificationChannelSlack},
		NotificationTemplateTransactionAccountFunding:       {NotificationChannelEmail},
		NotificationTemplateTransactionPayout:               {NotificationChannelEmail},
		NotificationTemplateCryptoTransactionTransfer:       {NotificationChannelEmail},
		NotificationTemplateTransactionSwapCurrency:         {NotificationChannelEmail},
		NotificationTemplateInitiateReset2FA:                {NotificationChannelEmail},
		NotificationTemplateInstantFXTransactionRequested:   {NotificationChannelEmail},
		NotificationTemplateInstantFXTransactionCompleted:   {NotificationChannelEmail},
	}
}

func (n NotificationTemplate) String() string {
	return string(n)
}
