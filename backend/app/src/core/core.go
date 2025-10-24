package core

import (
	"context"
	"errors"
	"time"

	"github.com/Vaulta-Inc/go-internals/services/apikeyservice"
	"github.com/go-co-op/gocron"
	"github.com/google/uuid"

	"backend.app/config"
	"backend.app/database"
	"backend.app/integrations/email"
	"backend.app/integrations/push"
	"backend.app/integrations/slack"
	"backend.app/pkg/middleware"
	"backend.app/src/common/constant"
	"backend.app/src/dtos"
	"backend.app/src/repo"
	"backend.app/src/services/pdfservice"
	"backend.app/src/services/tokenservice"
	"backend.app/src/services/twofaservice"
	"backend.app/src/services/upload"
	"github.com/Vaulta-Inc/go-internals/common/constants"
	internalConfig "github.com/Vaulta-Inc/go-internals/config"
	"github.com/Vaulta-Inc/go-internals/integrations/banking"
	api "github.com/Vaulta-Inc/go-internals/integrations/fireblocks"
	"github.com/Vaulta-Inc/go-internals/integrations/metamap"
	"github.com/Vaulta-Inc/go-internals/logger"
	"github.com/Vaulta-Inc/go-internals/models"
	"github.com/Vaulta-Inc/go-internals/response"
	"github.com/Vaulta-Inc/go-internals/services/redisservice"
)

type Core struct {
	twoFAService twofaservice.TwoFAService
	repo         repo.Operations
	Config       *config.ConfigType
	TokenService tokenservice.TokenOperations
	redisService redisservice.Redis
	middleware   *middleware.Middleware
	// grpcService   grpcservice.Isv
	uploadService     upload.Uploader
	emailService      map[string]email.EmailService
	pushService       map[string]push.PushService
	pdfService        map[string]pdfservice.PdfService
	fireblocksService api.FireblocksService
	cron              *gocron.Scheduler
	log               *logger.Logger
	slack             *slack.Slack
	banking           banking.Banking
	metaMap           *metamap.Metamap
	apiKeyService     apikeyservice.ApiKeyService
}

//go:generate mockgen -source core.go -destination ./mock/mock_core.go -package mock_core Operations
type Operations interface {
	Middleware() *middleware.Middleware

	// audit log
	GetAuditLogs(ctx context.Context, user *models.User, query *models.APIPagingDto) *response.Response

	// account
	CreateAccount(ctx context.Context, data *dtos.CreateAccountDto, user *models.User, source *models.AuditSource) *response.Response
	CreateAccountRequest(ctx context.Context, data *dtos.CreateAccountDto, user *models.User, source *models.AuditSource) *response.Response
	GetSingleAccount(ctx context.Context, accountId uuid.UUID, user *models.User, source *models.AuditSource) *response.Response
	GetAccounts(ctx context.Context, user *models.User, query *models.APIPagingDto) *response.Response

	// auth
	InviteCollaborator(ctx context.Context, user *models.User, data *dtos.EmailDto, source *models.AuditSource) *response.Response
	InviteUser(ctx context.Context, user *models.User, data *dtos.InviteUserDto, source *models.AuditSource) *response.Response
	AcceptInvite(ctx context.Context, user *models.User, data *dtos.AcceptInviteDto, source *models.AuditSource) *response.Response

	SignUpBusiness(ctx context.Context, data *dtos.SignUpBusinessDto) *response.Response
	ResendBusinessEmailConfirmation(ctx context.Context, data *dtos.EmailDto) *response.Response
	VerifyBusinessEmail(ctx context.Context, data *dtos.EmailTokenDto) *response.Response
	Login(ctx context.Context, data dtos.SignInDto, source *models.AuditSource) *response.Response
	SendResetPasswordToken(ctx context.Context, email string) *response.Response
	ChangePassword(ctx context.Context, data *dtos.ChangePasswordDto, user *models.User) *response.Response
	ResetPassword(ctx context.Context, data *dtos.ResetPasswordDto) *response.Response
	RefreshTokens(ctx context.Context, user *models.User) *response.Response

	// banking
	GetAllBanksByCountry(ctx context.Context, country constants.Country) *response.Response
	VerifyAccountNumber(ctx context.Context, data *dtos.VerifyAccountNumberDto) *response.Response
	VerifyMobileMoneyNumber(ctx context.Context, data *dtos.VerifyMobileMoneyDto) *response.Response

	// beneficiary
	CreateBeneficiary(ctx context.Context, data *dtos.CreateBeneficiaryDto, user *models.User, source *models.AuditSource) *response.Response
	UpdateBeneficiary(ctx context.Context, beneficiaryId uuid.UUID, data *dtos.UpdateBeneficiaryDto, user *models.User, source *models.AuditSource) *response.Response
	GetSingleBeneficiary(ctx context.Context, beneficiaryId uuid.UUID, user *models.User) *response.Response
	GetAllBeneficiaries(ctx context.Context, user *models.User, query *models.APIPagingDto) *response.Response
	DeleteBeneficiary(ctx context.Context, beneficiaryId uuid.UUID, user *models.User, source *models.AuditSource) *response.Response

	// business
	GetBusiness(ctx context.Context, user *models.User) *response.Response

	// crypto-wallet
	CreateCryptoWallet(ctx context.Context, data *dtos.CreateCryptoWalletDto, user *models.User, source *models.AuditSource) *response.Response
	GetSingleCryptoWallet(ctx context.Context, cryptoWalletId uuid.UUID, user *models.User) *response.Response
	GetCryptoWallets(ctx context.Context, user *models.User, query *models.APIPagingDto) *response.Response
	// crypto-wallet via api
	ApiGetCryptoWallets(ctx context.Context, business *models.Business, query *models.APIPagingDto) *response.Response
	ApiGetSingleCryptoWallet(ctx context.Context, cryptoWalletId uuid.UUID, business *models.Business) *response.Response

	// exchange rates
	GetExchangeRatesAnalytics(ctx context.Context, data *dtos.GetRatesAnalyticsDto) *response.Response
	GetLatestRate(ctx context.Context, data *dtos.GetRatesDto) *response.Response
	GetInstantFxFee(ctx context.Context, data *dtos.GetInstantFxFeeDto) *response.Response

	// external account
	CreateExternalWallet(ctx context.Context, data *dtos.CreateExternalWalletDto, user *models.User, source *models.AuditSource) *response.Response
	GetSingleExternalWallet(ctx context.Context, externalWalletId, businessId uuid.UUID) *response.Response
	GetExternalWallets(ctx context.Context, user *models.User, query *models.APIPagingDto) *response.Response

	// fee
	GetTransactionFee(ctx context.Context, data *dtos.GetTransactionFeeDto) *response.Response
	GetCryptoTransferFee(ctx context.Context, data *dtos.GetCryptoTransferFeeDto, user *models.User) *response.Response

	// payments
	CryptoWalletToWalletTransfer(ctx context.Context, data *dtos.CryptoWalletToWalletTransferDto, user *models.User, source *models.AuditSource) *response.Response
	CryptoWalletToExternalWalletTransfer(ctx context.Context, data *dtos.CryptoWalletToExternalWalletTransferDto, user *models.User, source *models.AuditSource) *response.Response
	SwapCurrency(ctx context.Context, data *dtos.CurrencySwapDto, user *models.User, source *models.AuditSource) *response.Response
	InitiateInstantFX(ctx context.Context, data *dtos.InstantFXDto, user *models.User, source *models.AuditSource) *response.Response
	CreateDeposit(ctx context.Context, data *dtos.CreateDepositDto, user *models.User, source *models.AuditSource) *response.Response

	// payout
	HandleAnchorPayoutCompleted(ctx context.Context, data *banking.NipEventData) *response.Response
	SendSinglePayout(ctx context.Context, data *dtos.SinglePayOutDto, user *models.User, source *models.AuditSource) *response.Response

	// kyb
	SubmitCompanyInformation(ctx context.Context, data *dtos.CompanyInformationDto, user *models.User, source *models.AuditSource) *response.Response
	ReSubmitCompanyInformation(ctx context.Context, data *dtos.ReSubmitCompanyInformationDto, user *models.User, source *models.AuditSource) *response.Response
	SubmitCompanyTransactionProfile(ctx context.Context, data *dtos.TransactionProfileDto, user *models.User, source *models.AuditSource) *response.Response
	ReSubmitTransactionProfile(ctx context.Context, data *dtos.ResubmitTransactionProfileDto, user *models.User, source *models.AuditSource) *response.Response
	SubmitEntityAddress(ctx context.Context, data *dtos.EntityAddressDto, user *models.User, source *models.AuditSource) *response.Response
	ReSubmitEntityAddress(ctx context.Context, data *dtos.ResubmitEntityAddressDto, user *models.User, source *models.AuditSource) *response.Response
	SubmitContactPerson(ctx context.Context, data *dtos.ContactPersonInformationDto, user *models.User, source *models.AuditSource) *response.Response
	ReSubmitContactInformation(ctx context.Context, data *dtos.ResubmitContactPersonInformationDto, user *models.User, source *models.AuditSource) *response.Response

	SubmitDirectorInfo(ctx context.Context, data *dtos.AddDirectorDto, user *models.User, source *models.AuditSource) *response.Response
	ResubmitDirectorInfo(ctx context.Context, directorId uuid.UUID, data *dtos.ReSubmitDirectorDto, user *models.User, source *models.AuditSource) *response.Response
	DeleteDirectorInfo(ctx context.Context, directorId uuid.UUID, user *models.User, source *models.AuditSource) *response.Response
	GetAllDirectors(ctx context.Context, user *models.User, query *models.APIPagingDto) *response.Response
	GetSingleDirector(ctx context.Context, user *models.User, directorId uuid.UUID) *response.Response
	SubmitEntityWithShares(ctx context.Context, data *models.CreateEntityWithSharesDto, user *models.User, source *models.AuditSource) *response.Response
	ResubmitEntityWithShares(ctx context.Context, entityId uuid.UUID, data *models.ReSubmitEntityWithSharesDto, user *models.User, source *models.AuditSource) *response.Response
	DeleteEntityWithShares(ctx context.Context, entityId uuid.UUID, user *models.User, source *models.AuditSource) *response.Response
	GetAllEntities(ctx context.Context, user *models.User, query *models.APIPagingDto) *response.Response
	GetSingleEntity(ctx context.Context, entityId uuid.UUID, user *models.User) *response.Response
	SendBiometricVerification(ctx context.Context, user *models.User, data *dtos.SendBiometricVerificationDto, source *models.AuditSource) *response.Response
	ReSendBiometricVerification(ctx context.Context, user *models.User, data *dtos.ResendBiometricVerificationDto, source *models.AuditSource) *response.Response
	GetBioMetricVerification(ctx context.Context, user *models.User) *response.Response

	UploadDocument(ctx context.Context, data *dtos.UploadDocumentDto, user *models.User, source *models.AuditSource) *response.Response
	GetAllUploadedDocuments(ctx context.Context, user *models.User, query *models.APIPagingDto) *response.Response

	// settings
	Initiate2FA(ctx context.Context, user *models.User, source *models.AuditSource) *response.Response
	Complete2FA(ctx context.Context, user *models.User, input *dtos.Confirm2FADto, source *models.AuditSource) *response.Response
	InitiateReset2FA(ctx context.Context, user *models.User, source *models.AuditSource) *response.Response
	Reset2FAWithRecoveryCode(ctx context.Context, input *dtos.Reset2FADto, user *models.User, source *models.AuditSource) *response.Response
	GetAllCurrencySettings(ctx context.Context) *response.Response
	GetSingleCurrencySetting(ctx context.Context, currencyCode constants.Currency) *response.Response
	GenerateApiKey(ctx context.Context, data *dtos.Confirm2FADto, user *models.User, source *models.AuditSource) *response.Response

	// transactions
	GetAllTransactions(ctx context.Context, user *models.User, query *models.APIPagingDto) *response.Response
	GetSingleTransaction(ctx context.Context, transactionId, businessId uuid.UUID) *response.Response
	GetTransactionsAnalytics(ctx context.Context, businessId uuid.UUID, baseCurrency constants.Currency, query *models.APIPagingDto) *response.Response
	GetTransactionReceipt(ctx context.Context, transactionId uuid.UUID, user *models.User) *response.Response
	ApiGetAllTransactions(ctx context.Context, businessId uuid.UUID, query *models.APIPagingDto) *response.Response
	ApiGetSingleTransaction(ctx context.Context, transactionHash string, businessId uuid.UUID) *response.Response

	// webhook
	HandleMetaMapVerification(ctx context.Context, event *dtos.MetaMapVerificationDto) *response.Response
	HandleFireBlockTransaction(ctx context.Context, event *dtos.FireBlocksTransactionEventDto) *response.Response
	HandleMetaMapIncNumberVerification(ctx context.Context, event *dtos.MetaMapCompanyInfo) *response.Response
	HandleMetaMapBvnVerification(ctx context.Context, event *dtos.MetaMapBvnVerificationDto) *response.Response
	HandleVirtualNuban(ctx context.Context, event *banking.AnchorVirtualNubanDto) *response.Response
	HandleAnchorPayments(ctx context.Context, event *banking.AnchorPaymentEventDto) *response.Response
	HandleAnchorCustomers(ctx context.Context, event *banking.AnchorCustomerIdentification) *response.Response
	HandleAnchorDocuments(ctx context.Context, event *banking.AnchorDocumentVerificationDto) *response.Response
	HandleWemaPayments(ctx context.Context, event *banking.WemaTransactionWebhookDto) *response.Response
	HandleGlobusPayments(ctx context.Context, event *banking.GlobusTransactionWebhookDto) *response.Response
	HandleMagmaSendPayoutCompleted(ctx context.Context, data *banking.MagmaSendPayoutWebhook) *response.Response
}

func New(db *database.Database, config *config.ConfigType, middleware *middleware.Middleware, log *logger.Logger) Operations {
	repos := repo.NewRepo(db, log)

	redis := redisservice.Redis{Client: db.RedisClient}
	tokenService := tokenservice.NewTokenService(&redis, repos, config)

	twoFAService := twofaservice.NewTwoFAService(config, log)

	internalConfig := &internalConfig.Config{
		MetaMapBaseUrl:             config.MetamapBaseUrl,
		MetaMapClientId:            config.MetamapClientId,
		MetaMapClientSecret:        config.MetamapClientSecret,
		EncryptionKey:              config.EncryptionKey,
		BvnWebhookUrl:              config.MetaMapBvnWebhookUrl,
		AnchorSecretKey:            config.AnchorSecretKey,
		AnchorBaseUrl:              config.AnchorBaseUrl,
		FireblocksBaseUrl:          config.FireblocksBaseURL,
		FireblocksPrivateKeyBase64: config.FireblocksPrivateKeyBase64,
		FireblocksApiKey:           config.FireblocksApiKey,
		AppEnv:                     config.AppEnv,
		Redis:                      redis,
		Log:                        log,
		MavaPayBaseUrl:             config.MavaPayBaseUrl,
		MavaPayApiKey:              config.MavaAPIKey,
		MagmaSendBaseUrl:           config.MagmaSendBaseUrl,
		MagmaSendApiKey:            config.MagmaSendApiKey,
	}

	// initialize fireblocks
	fireblocksService, err := api.NewFireblocks(internalConfig)
	if err != nil {
		log.Fatal("failed to initialize fireblocks service: %v", err)
	}

	c := Core{
		twoFAService:  twoFAService,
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
		pdfService: map[string]pdfservice.PdfService{
			constant.PdfPackagePdFire.ToString(): pdfservice.NewPdfire(),
		},
		fireblocksService: fireblocksService,
		cron:              gocron.NewScheduler(time.UTC),
		log:               log,
		slack:             slack.NewSlack(config, log),
		banking:           *banking.NewBanking(internalConfig),
		metaMap:           metamap.NewMetamap(internalConfig),
		apiKeyService:     apikeyservice.NewApiKeyService(internalConfig),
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

	//upload file into destination folder
	savedFile, err := c.uploadService.UploadFile(file)
	if err != nil {
		c.log.Debug("UploadFileToAwsS3:UploadFile file error: (%v)", err)
		return nil, errors.New("file upload failed")
	}

	return savedFile, nil
}
