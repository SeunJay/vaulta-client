package push

import (
	"context"

	"backend.app/config"

	"github.com/Vaulta-Inc/go-internals/common/helpers"
	"github.com/Vaulta-Inc/go-internals/models"

	firebase "firebase.google.com/go"
	"firebase.google.com/go/messaging"
	"github.com/rs/zerolog/log"
	"google.golang.org/api/option"
)

type FireBase struct {
	config *config.ConfigType
	client *messaging.Client
}

func NewFirebase(c *config.ConfigType) (PushService, error) {
	secret, err := helpers.Base64StringToByte(c.FireBaseAuthKey)
	if err != nil {
		return nil, err
	}
	opts := []option.ClientOption{option.WithCredentialsJSON(secret)}
	// Initialize firebase app
	app, err := firebase.NewApp(context.Background(), nil, opts...)
	if err != nil {
		return nil, err
	}
	fcmClient, err := app.Messaging(context.Background())
	if err != nil {
		return nil, err
	}
	fBase := &FireBase{
		config: c,
		client: fcmClient,
	}

	return PushService(fBase), nil
}

func (f FireBase) SendPush(job models.NotificationJob) error {
	body, err := parsePushTemplate(job)
	if err != nil {
		return err
	}
	title := "Notification!!!"
	if job.Content["subject"] != nil {
		title = job.Content["subject"].(string)
	}
	response, err := f.client.Send(context.Background(), &messaging.Message{

		Notification: &messaging.Notification{
			Title: title,
			Body:  *body,
		},
		Token: job.To[0], // it's a single device token
	})
	log.Debug().Msgf("PUSH RESPONSE %v", response)
	if err != nil {
		return err
	}

	return nil

}
