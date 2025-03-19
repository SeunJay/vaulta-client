package email

import (
	"os"
	"path/filepath"

	"github.com/Vaulta-Inc/go-internals/common/helpers"
	"github.com/Vaulta-Inc/go-internals/models"
)

// EmailService It exposes all methods available in the email services

//go:generate mockgen -source email.go -destination ./mock/mock_email.go -package mock_email EmailService
type EmailService interface {
	SendEmail(job models.NotificationJob) error
}

// parseEmailTemplate Parses the email content variables into an html file
func parseEmailTemplate(job models.NotificationJob) (*string, error) {
	cwd, _ := os.Getwd()
	templateFileName := filepath.Join(cwd, "templates", "email", string(job.Template)+".html")

	str, err := helpers.ParseTemplate(templateFileName, job.Content)
	if err != nil {
		return nil, err
	}
	job.Content["contentBody"] = *str

	// add images base url
	// imagesPath := filepath.Join(storageBaseUrl, "static-images")
	// job.Content["imageUrl"] = imagesPath

	carcassFileName := filepath.Join(cwd, "templates", "email", "carcass.html")

	return helpers.ParseTemplate(carcassFileName, job.Content)

	//return helpers.ParseTemplate(templateFileName, job.Content)
}
