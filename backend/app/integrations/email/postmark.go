package email

import (
	"fmt"

	"backend.app/config"
	"backend.app/pkg/rest"
	"github.com/Vaulta-Inc/go-internals/common/helpers"
	"github.com/Vaulta-Inc/go-internals/models"
)

// Postmark the postmark object
type Postmark struct {
	config *config.ConfigType
	rest   *rest.RestClient
}

func NewPostMark(config *config.ConfigType) EmailService {
	postmark := &Postmark{
		config: config,
		rest:   rest.NewRestClient("https://api.postmarkapp.com"),
	}

	return EmailService(postmark)
}

func (p *Postmark) SendEmail(job models.NotificationJob) error {
	message, err := parseEmailTemplate(job)
	if err != nil {
		return err
	}
	data := helpers.Map{
		"From":          job.From,
		"To":            *message,
		"Subject":       job.Content["subject"],
		"HtmlBody":      *message,
		"MessageStream": "outbound",
	}

	for _, to := range job.To {
		data["to"] = to
		err = p.sendRequest(data, "/email")
		if err != nil {
			return err
		}
	}

	return nil
}

func (p *Postmark) getHeaders() map[string]string {
	return map[string]string{
		"Content-Type":            "application/json",
		"X-Postmark-Server-Token": p.config.PostmarkToken,
	}
}

func (p *Postmark) sendRequest(payload map[string]interface{}, endpoint string) error {

	resp, err := p.rest.Post(endpoint, payload, p.getHeaders())
	fmt.Println("response", resp)

	if err != nil {
		return err
	}
	return nil
}
