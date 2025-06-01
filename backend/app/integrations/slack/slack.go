package slack

import (
	"os"
	"path/filepath"

	"github.com/Vaulta-Inc/go-internals/common/helpers"
	"github.com/Vaulta-Inc/go-internals/logger"
	"github.com/Vaulta-Inc/go-internals/models"
	"github.com/slack-go/slack"

	"backend.app/config"

	"backend.app/src/common/constant"
)

type Slack struct {
	config       *config.ConfigType
	veeBotClient *slack.Client
	log          *logger.Logger
}

func NewSlack(config *config.ConfigType, log *logger.Logger) *Slack {
	return &Slack{
		config:       config,
		log:          log,
		veeBotClient: slack.New(config.VeeBotAuthToken),
	}

}

func (s *Slack) sendSlackVeeBotMessage(job models.NotificationJob) error {
	message, err := getTextFromTemplate(job)
	if err != nil {
		return err
	}
	for _, to := range job.To {
		ChannelID, timestamp, err := s.veeBotClient.PostMessage(to, slack.MsgOptionText(*message, false))
		if err != nil {
			s.log.Info("Message not sent successfully to %s channel at %s : %v", ChannelID, timestamp, err)
			return err
		}
		s.log.Info("Message sent successfully to %s channel at %s", ChannelID, timestamp)
	}

	return nil
}

func (s *Slack) ReportEvent(message, channelId string) error {
	job := models.NotificationJob{
		To:       []string{channelId},
		Template: constant.NotificationTemplateSlackNexusEvents.String(),
		Content: helpers.Map{
			"message": message,
		},
	}

	return s.sendSlackVeeBotMessage(job)
}

func (s *Slack) SendErrorMessage(context, channelId, message string) error {
	return nil
}

func (s *Slack) SendAlertMessage(context, channelId, message string) error {
	return nil
}

func (s *Slack) SendInfoMessage(context, message string, channelIds []string) error {

	job := models.NotificationJob{
		To:       channelIds,
		Template: constant.NotificationTemplateSlackInfo.String(),
		Content: helpers.Map{
			"service": "business.app",
			"context": context,
			"type":    "info",
			"message": message,
		},
	}

	return s.sendSlackVeeBotMessage(job)
}

func getTextFromTemplate(job models.NotificationJob) (*string, error) {

	cwd, _ := os.Getwd()

	templateFileName := filepath.Join(cwd, "templates", "slack", string(job.Template)+".txt")

	str, err := helpers.ParseTemplate(templateFileName, job.Content)
	if err != nil {
		return nil, err
	}
	return str, nil
}
