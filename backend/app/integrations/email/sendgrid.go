package email

import (
	"log"

	"github.com/sendgrid/sendgrid-go"
	"github.com/sendgrid/sendgrid-go/helpers/mail"

	"backend.app/config"
	"github.com/Vaulta-Inc/go-internals/models"
)

// SendGrid The sendgrid provider object
type SendGrid struct {
	config *config.ConfigType
	client *sendgrid.Client
}

// NewSendGrid Instantiates the sendgrid provider object and returns the EmailService interface
func NewSendGrid(config *config.ConfigType) EmailService {
	sendGrid := &SendGrid{config: config, client: sendgrid.NewSendClient(config.SendGridApiKey)}
	service := EmailService(sendGrid)
	return service
}

// SendEmail Sends emails
func (s *SendGrid) SendEmail(job models.NotificationJob) error {
	m := mail.NewV3Mail()

	body, err := parseEmailTemplate(job)
	if err != nil {
		return err
	}
	//job.From = "trysecured@gmail.com"
	from := mail.NewEmail("", job.From)
	m.SetFrom(from)
	m.AddContent(mail.NewContent("text/html", *body))

	p := mail.NewPersonalization()

	// Add To
	var toAddress []*mail.Email
	for _, email := range job.To {
		toAddress = append(toAddress, mail.NewEmail("", email))
	}

	p.AddTos(toAddress...)

	// Add CCs
	for _, email := range job.CcEmails {
		//ccEmails = append(ccEmails, email)
		p.AddCCs(mail.NewEmail("", email))
	}
	p.Subject = "Vaulta Email"
	if job.Content["subject"] != nil {
		p.Subject = job.Content["subject"].(string)
	}

	m.AddPersonalizations(p)

	_, err = s.client.Send(m)
	//log.Printf("smtp response: %v", resp)
	if err != nil {
		log.Printf("smtp error: %s", err)
		return err
	}
	return nil
}
