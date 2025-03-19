package push

import (
	"os"
	"path/filepath"

	"github.com/Vaulta-Inc/go-internals/common/helpers"
	"github.com/Vaulta-Inc/go-internals/models"
)

type PushService interface {
	SendPush(job models.NotificationJob) error
}

func parsePushTemplate(job models.NotificationJob) (*string, error) {
	cwd, _ := os.Getwd()
	templateFileName := filepath.Join(cwd, "templates", "push", string(job.Template)+".txt")
	return helpers.ParseTemplate(templateFileName, job.Content)
}
