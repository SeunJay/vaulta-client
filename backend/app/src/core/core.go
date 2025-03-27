package core

import (
	"context"
	"errors"
	"time"

	"backend.app/config"
	"backend.app/database"
	"backend.app/integrations/email"
	"backend.app/integrations/push"
	"backend.app/integrations/slack"
	"backend.app/pkg/logger"
	"backend.app/pkg/middleware"
	"backend.app/src/dtos"
	"backend.app/src/repo"
	"backend.app/src/services/redisservice"
	"backend.app/src/services/tokenservice"
	"backend.app/src/services/upload"
	"github.com/Vaulta-Inc/go-internals/models"
	"github.com/Vaulta-Inc/go-internals/response"
	"github.com/go-co-op/gocron"
	"github.com/google/uuid"
)

type Core struct {
	repo         repo.Operations
	Config       *config.ConfigType
	TokenService tokenservice.TokenOperations
	redisService redisservice.Redis
	middleware   *middleware.Middleware
	// grpcService   grpcservice.Isv
	uploadService upload.Uploader
	emailService  map[string]email.EmailService
	pushService   map[string]push.PushService
	cron          *gocron.Scheduler
	log           *logger.Logger
	slack         *slack.Slack
}

//go:generate mockgen -source core.go -destination ./mock/mock_core.go -package mock_core Operations
type Operations interface {
	Middleware() *middleware.Middleware

	// audit log
	GetAuditLogs(ctx context.Context, query *models.APIPagingDto) *response.Response

	// auth
	InviteUser(ctx context.Context, user *models.User, data *dtos.InviteUserDto, source *models.AuditSource) *response.Response
	AcceptInvite(ctx context.Context, user *models.User, data *dtos.AcceptInviteDto, source *models.AuditSource) *response.Response
	Login(ctx context.Context, data dtos.SignInDto, source *models.AuditSource) *response.Response
	ConfirmLoginToken(ctx context.Context, data *dtos.ConfirmLoginDto, source *models.AuditSource) *response.Response
	RefreshTokens(ctx context.Context, user *models.User) *response.Response

	// role
	CreateRole(ctx context.Context, data *dtos.CreateRoleDto, user *models.User, source *models.AuditSource) *response.Response
	GetPermissions() *response.Response
	GetRoles(ctx context.Context, query *models.APIPagingDto) *response.Response
	GetSingleRole(ctx context.Context, roleId uuid.UUID) *response.Response
	UpdateRole(ctx context.Context, roleId uuid.UUID, actor *models.User, source *models.AuditSource, data *dtos.UpdateRoleDto) *response.Response
	DeleteRole(ctx context.Context, roleId uuid.UUID, actor *models.User, source *models.AuditSource) *response.Response

	// webhook
	HandleMetaMapVerification(ctx context.Context, event *dtos.MetaMapVerificationDto) *response.Response
}

func New(db *database.Database, config *config.ConfigType, middleware *middleware.Middleware, log *logger.Logger) Operations {
	repos := repo.NewRepo(db, log)

	redis := redisservice.Redis{Client: db.RedisClient}
	tokenService := tokenservice.NewTokenService(&redis, repos, config)

	c := Core{
		repo:          repos,
		redisService:  redis,
		Config:        config,
		TokenService:  tokenService,
		middleware:    middleware,
		uploadService: *upload.NewUpload(config),
		emailService: map[string]email.EmailService{
			"sendgrid": email.NewSendGrid(config),
			"postmark": email.NewPostMark(config),
		},

		cron:  gocron.NewScheduler(time.UTC),
		log:   log,
		slack: slack.NewSlack(config, log),
	}
	op := Operations(&c)

	// start cron
	Cron(&c)

	return op

}

func (c *Core) Middleware() *middleware.Middleware {
	return c.middleware
}
func (c *Core) UploadFileToAwsS3(file upload.FileInput, maxFileSize int64, allowedFileTypes []upload.AttachmentKind) (*models.AWSObjectUrl, error) {
	//validate image
	err := c.uploadService.ValidateFile(file, maxFileSize, allowedFileTypes) // validating the file(s)
	if err != nil {
		c.log.Debug("UploadFileToAwsS3:validateFile [%v] : (%v)", file.Name, err)
		return nil, err
	}

	//upload file into destination  folder
	savedFile, err := c.uploadService.UploadFile(file)
	if err != nil {
		c.log.Debug("UploadFileToAwsS3:UploadFile file error: (%v)", err)
		return nil, errors.New("file upload failed")
	}

	return savedFile, nil
}
