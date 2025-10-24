package handlers

import (
	"strconv"

	"github.com/Vaulta-Inc/go-internals/common/constants"

	"backend.app/config"
	"backend.app/database"

	"backend.app/pkg/middleware"

	"backend.app/src/common/constant"
	"backend.app/src/core"
	"github.com/Vaulta-Inc/go-internals/logger"
	"github.com/Vaulta-Inc/go-internals/models"

	"github.com/gin-gonic/gin"
)

type Handler struct {
	core   core.Operations
	log    *logger.Logger
	config *config.ConfigType
}

const API_END_POINT_STRING = "api/v1"

type Operations interface {
	// account
	CreateAccount(c *gin.Context)
	GetSingleAccount(c *gin.Context)
	GetAllAccounts(c *gin.Context)
	CreateAccountRequest(c *gin.Context)

	// audit logs
	GetAllAuditLogs(c *gin.Context)

	// auth
	InviteCollaborator(c *gin.Context)
	InviteUser(c *gin.Context)
	AcceptInvitation(c *gin.Context)

	SignUpBusiness(c *gin.Context)
	ResendBusinessEmailConfirmation(c *gin.Context)
	VerifyBusinessEmail(c *gin.Context)
	Login(c *gin.Context)
	SendResetPasswordToken(c *gin.Context)
	ResetPassword(c *gin.Context)
	Me(c *gin.Context)

	// banks
	GetAllBanks(c *gin.Context)
	VerifyAccountNumber(c *gin.Context)
	VerifyMobileMoney(c *gin.Context)

	// beneficiary
	CreateBeneficiary(c *gin.Context)
	UpdateBeneficiary(c *gin.Context)
	GetSingleBeneficiary(c *gin.Context)
	GetAllBeneficiaries(c *gin.Context)
	DeleteBeneficiary(c *gin.Context)

	// business
	GetBusiness(c *gin.Context)

	// crypto-wallet
	CreateCryptoWallet(c *gin.Context)
	GetSingleCryptoWallet(c *gin.Context)
	GetAllCryptoWallets(c *gin.Context)
	ApiGetSingleCryptoWallet(c *gin.Context)
	ApiGetAllCryptoWallets(c *gin.Context)

	// exchange rate
	GetExchangeRatesAnalytics(c *gin.Context)
	GetExchangeRates(c *gin.Context)

	// external-wallet
	CreateExternalWallet(c *gin.Context)
	GetSingleExternalWallet(c *gin.Context)
	GetAllExternalWallets(c *gin.Context)

	// fee
	GetTransactionFee(c *gin.Context)
	GetCryptoTransferFee(c *gin.Context)
	GetInstantFXTransactionFee(c *gin.Context)

	// kyb
	SubmitCompanyInformation(c *gin.Context)
	ReSubmitCompanyInformation(c *gin.Context)
	SubmitTransactionProfile(c *gin.Context)
	ReSubmitTransactionProfile(c *gin.Context)
	SubmitEntityAddress(c *gin.Context)
	ReSubmitEntityAddress(c *gin.Context)
	SubmitContactPerson(c *gin.Context)
	ReSubmitContactPerson(c *gin.Context)

	SubmitDirectorInformation(c *gin.Context)
	ReSubmitDirectorInformation(c *gin.Context)
	GetDirectors(c *gin.Context)
	GetSingleDirector(c *gin.Context)
	DeleteDirectorInfo(c *gin.Context)
	SubmitEntityWithShares(c *gin.Context)
	ReSubmitEntityWithShares(c *gin.Context)
	DeleteEntityWithShares(c *gin.Context)
	GetAllEntitiesWithShares(c *gin.Context)
	GetSingleEntityWithShares(c *gin.Context)
	SendBiometricVerification(c *gin.Context)
	ReSendBiometricVerification(c *gin.Context)
	GetBiometricInfo(c *gin.Context)

	UploadDocument(c *gin.Context)
	GetDocuments(c *gin.Context)

	// middlewares
	AuthenticatedUserMiddleware() gin.HandlerFunc
	StateTokenMiddleware() gin.HandlerFunc
	JSONLogMiddleware(serName string, exclude []string) gin.HandlerFunc
	LogoutMiddleware() gin.HandlerFunc
	PermissionMiddleware(permissions []constant.UserRole) gin.HandlerFunc
	RateLimiter() gin.HandlerFunc
	AuthenticatedApiMiddleware() gin.HandlerFunc

	// payments
	CryptoWalletToWalletTransfer(c *gin.Context)
	CryptoWalletToExternalWalletTransfer(c *gin.Context)
	SinglePayOut(c *gin.Context)
	InitiateInstantFXTransfer(c *gin.Context)
	SwapCurrency(c *gin.Context)
	CreateDeposit(c *gin.Context)

	// settings
	ChangePassword(c *gin.Context)
	Initiate2FA(c *gin.Context)
	Complete2FA(c *gin.Context)
	Initiate2FAReset(c *gin.Context)
	Complete2FAReset(c *gin.Context)
	GetAllCurrencySettings(c *gin.Context)
	GetSingleCurrencySetting(c *gin.Context)
	GenerateApiKey(c *gin.Context)

	// transaction
	GetAllTransactions(c *gin.Context)
	GetSingleTransaction(c *gin.Context)
	ApiGetAllTransactions(c *gin.Context)
	ApiGetSingleTransaction(c *gin.Context)
	GetTransactionsAnalytics(c *gin.Context)
	GetTransactionReceipt(c *gin.Context)

	// webhook
	HandleMetaMapBiometricsVerification(c *gin.Context)
	HandleMetaMapIncNumberVerification(c *gin.Context)
	HandleMetaMapDirectorVerification(c *gin.Context)
	HandleMetaMapTaxNumberVerification(c *gin.Context)
	HandleMetaMapBvnVerification(c *gin.Context)
	HandleAnchorVirtualNubanWebhook(c *gin.Context)
	HandleGlobusPaymentsWebhook(c *gin.Context)
	HandleFireBlockTransaction(c *gin.Context)
	HandleAnchorPaymentsWebhook(c *gin.Context)
	HandleAnchorPayoutWebhook(c *gin.Context)
	HandleAnchorCustomerIdentificationWebhook(c *gin.Context)
	HandleAnchorDocumentWebhook(c *gin.Context)
	HandleWemaPaymentWebhook(c *gin.Context)
	HandleMagmaSendPayoutWebhook(c *gin.Context)
}

func NewHandler(db *database.Database, config *config.ConfigType, log *logger.Logger) Operations {
	newMiddleware, err := middleware.NewMiddleware(db, config, log)
	if err != nil {
		log.Fatal("middleware error: %v", err)
	}

	h := Handler{
		core:   core.New(db, config, newMiddleware, log),
		config: config,
		log:    log,
	}
	op := Operations(&h)
	return op
}

func getSource(c *gin.Context) *models.AuditSource {

	return &models.AuditSource{
		IpAddress: c.ClientIP(),
		Device:    c.Request.UserAgent(),
	}
}

func getPagingInfo(c *gin.Context) models.APIPagingDto {
	var paging models.APIPagingDto

	limit, _ := strconv.Atoi(c.Query("limit"))
	page, _ := strconv.Atoi(c.Query("page"))
	paging.Filter = c.Query("filter")
	paging.Cursor = c.Query("cursor")

	paging.Limit = limit
	paging.Page = page
	return paging
}

func getNetwork(network string) *constants.Network {
	if network == "" {
		return nil
	}
	tmp := constants.Network(network)
	return &tmp
}
