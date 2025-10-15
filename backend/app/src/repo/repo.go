package repo

import (
	"context"
	"fmt"
	"strings"
	"time"

	"github.com/google/uuid"
	"gorm.io/gorm"

	"backend.app/database"

	"backend.app/src/model"
	"github.com/Vaulta-Inc/go-internals/common/helpers"
	"github.com/Vaulta-Inc/go-internals/logger"
	"github.com/Vaulta-Inc/go-internals/models"
)

type WhereObj struct {
	field     string
	condition string
	value     interface{}
}
type TotalResult struct {
	Total float64 `json:"total"`
}

const (
	DEFAULTPAGE                  = 1
	DEFAULTLIMIT                 = 10
	PageDefaultSortBy            = "created_at"
	PageDefaultSortDirectionDesc = "desc"
)

type Repo struct {
	Repo *database.Database
	log  *logger.Logger
}

// Operations exposes all repo methods to external packages.

//go:generate mockgen -source repo.go -destination ./mock/mock_repo.go -package mock_repo Operations
type Operations interface {

	// account
	CreateAccount(ctx context.Context, account *models.Account) (*models.Account, error)
	GetAccount(ctx context.Context, filter map[string]any) (*models.Account, error)
	GetAllAccounts(ctx context.Context, businessId uuid.UUID, query *models.APIPagingDto) (*models.AccountsResponse, error)
	UpdateAccountByID(ctx context.Context, id uuid.UUID, data map[string]interface{}) error
	CreateAccountDetail(ctx context.Context, accountDetail *models.AccountDetail) (*models.AccountDetail, error)
	GetAccountDetail(ctx context.Context, filter map[string]any) (*models.AccountDetail, error)
	UpdateAccountDetailByID(ctx context.Context, id uuid.UUID, data map[string]interface{}) error
	GetAllAccountDetails(ctx context.Context, businessId uuid.UUID, query *models.APIPagingDto) (*models.AccountDetailsResponse, error)

	// api-key
	CreateApiKey(ctx context.Context, apiKey *models.ApiKey) (*models.ApiKey, error)
	GetApiKey(ctx context.Context, filter map[string]any) (*models.ApiKey, error)
	UpdateApiKeyByID(ctx context.Context, id, entityId uuid.UUID, data map[string]interface{}) error

	// approval
	CreateApproval(ctx context.Context, approval *models.Approval) (*models.Approval, error)
	UpdateApprovalById(ctx context.Context, id uuid.UUID, data map[string]any) error
	GetApproval(ctx context.Context, filter map[string]any) (*models.Approval, error)

	// audit log
	CreateAuditLog(ctx context.Context, auditLog *model.AuditLog) (*model.AuditLog, error)
	GetAllAuditLogs(ctx context.Context, user *models.User, query *models.APIPagingDto) (*model.AuditLogsResponse, error)
	// balance
	GetBalanceById(ctx context.Context, balanceId uuid.UUID) (*models.Balance, error)
	GetSingleBalance(ctx context.Context, filter map[string]any) (*models.Balance, error)
	GetBalanceHistory(ctx context.Context, filter map[string]any, sort string, limit ...int) ([]*models.BalanceHistory, error)
	CreateBalanceWithHistory(ctx context.Context, balance models.Balance) (*models.Balance, error)
	UpdateBalanceLedger(ctx context.Context, balanceId uuid.UUID, balanceFields map[string]interface{}) (*models.BalanceTxnResponse, error)
	// biometrics user
	CreateBiometricUser(ctx context.Context, biometricUser *models.BiometricsUser) (*models.BiometricsUser, error)
	GetBiometricUser(ctx context.Context, filter map[string]interface{}) (*models.BiometricsUser, error)
	GetMultipleBiometricUsers(ctx context.Context, filter map[string]any) ([]*models.BiometricsUser, error)
	UpdateMultipleBiometricUsers(ctx context.Context, biometricUsers []*models.BiometricsUser) error
	UpdateBiometricUserById(ctx context.Context, id uuid.UUID, biometricUser *models.BiometricsUser) error

	// beneficiary
	CreateBeneficiary(ctx context.Context, beneficiary *models.Beneficiary) (*models.Beneficiary, error)
	GetBeneficiary(ctx context.Context, filter map[string]any) (*models.Beneficiary, error)
	UpdateBeneficiaryByID(ctx context.Context, id uuid.UUID, beneficiary *models.Beneficiary) error
	DeleteBeneficiary(ctx context.Context, entity *models.Beneficiary) error
	GetAllBeneficiaries(ctx context.Context, businessId uuid.UUID, query *models.APIPagingDto) (*models.BeneficiariesResponse, error)

	// beneficiary provider
	CreateBeneficiaryProvider(ctx context.Context, beneficiaryProvider *models.BeneficiaryProvider) (*models.BeneficiaryProvider, error)
	GetBeneficiaryProvider(ctx context.Context, filter map[string]any) (*models.BeneficiaryProvider, error)

	//business
	CreateBusiness(ctx context.Context, business *models.Business) (*models.Business, error)
	GetBusiness(ctx context.Context, filter map[string]any) (*models.Business, error)
	UpdateBusinessByID(ctx context.Context, id uuid.UUID, business *models.Business) error

	// business provider
	CreateBusinessProvider(ctx context.Context, businessProvider *models.BusinessProvider) (*models.BusinessProvider, error)
	GetBusinessProvider(ctx context.Context, filter map[string]any) (*models.BusinessProvider, error)

	// change history
	CreateChangeHistory(ctx context.Context, changeHistory *models.ChangeHistory) (*models.ChangeHistory, error)
	GetChangeHistory(ctx context.Context, filter map[string]any) ([]*models.ChangeHistory, error)

	// crypto-asset
	CreateCryptoWallet(ctx context.Context, cryptoAsset *models.CryptoWallet) (*models.CryptoWallet, error)
	GetCryptoWallet(ctx context.Context, filter map[string]interface{}) (*models.CryptoWallet, error)
	UpdateCryptoWalletByID(ctx context.Context, id uuid.UUID, data map[string]interface{}) error
	GetAllCryptoWallets(ctx context.Context, businessId uuid.UUID, query *models.APIPagingDto) (*models.CryptoWalletsResponse, error)

	// director
	CreateDirector(ctx context.Context, director *models.Director) (*models.Director, error)
	GetDirector(ctx context.Context, filter map[string]any) (*models.Director, error)
	GetMultipleDirectors(ctx context.Context, filter map[string]any) ([]*models.Director, error)
	UpdateDirectorByID(ctx context.Context, id uuid.UUID, director *models.Director) error
	UpdateMultipleDirectors(ctx context.Context, directors []*models.Director) error
	CountDirector(ctx context.Context, businessId uuid.UUID, queryFilter []*models.QueryFilter) (int64, error)
	TotalDirector(ctx context.Context, businessId uuid.UUID, field string) (float64, error)
	DeleteDirector(ctx context.Context, director *models.Director) error
	GetAllDirectors(ctx context.Context, businessId uuid.UUID, query *models.APIPagingDto) (*models.DirectorsResponse, error)

	// documents
	CreateDocument(ctx context.Context, document *models.Document) (*models.Document, error)
	GetDocument(ctx context.Context, filter map[string]any) (*models.Document, error)
	GetMultipleDocuments(ctx context.Context, filter map[string]any) ([]*models.Document, error)
	UpdateDocumentById(ctx context.Context, id uuid.UUID, document *models.Document) error
	GetAllDocuments(ctx context.Context, businessId uuid.UUID, query *models.APIPagingDto) (*models.DocumentsResponse, error)
	CountDocument(ctx context.Context, businessId uuid.UUID, queryFilter []*models.QueryFilter) (int64, error)

	// entities with shares
	CreateEntityWithShares(ctx context.Context, entity *models.EntityWithShares) (*models.EntityWithShares, error)
	GetEntityWithShares(ctx context.Context, filter map[string]interface{}) (*models.EntityWithShares, error)
	UpdateEntityWithSharesByID(ctx context.Context, id uuid.UUID, entity *models.EntityWithShares) error
	TotalEntityWithShares(ctx context.Context, field string, businessId uuid.UUID) (float64, error)
	DeleteEntityWithShares(ctx context.Context, entity *models.EntityWithShares) error
	GetMultipleEntities(ctx context.Context, filter map[string]interface{}) ([]*models.EntityWithShares, error)
	GetAllEntities(ctx context.Context, businessId uuid.UUID, query *models.APIPagingDto) (*models.EntityWithSharesResponse, error)
	CountEntities(ctx context.Context, businessId uuid.UUID, queryFilter []*models.QueryFilter) (int64, error)

	// exchange rates
	GetExchangeRatesByInterval(ctx context.Context, filter map[string]any, interval int) ([]*models.SystemRate, error)
	GetLatestExchangeRate(ctx context.Context, filter map[string]any) (*models.SystemRate, error)

	// external wallets
	CreateExternalWallet(ctx context.Context, externalWallet *models.ExternalWallet) (*models.ExternalWallet, error)
	GetExternalWallet(ctx context.Context, filter map[string]any) (*models.ExternalWallet, error)
	GetAllExternalWallets(ctx context.Context, businessId uuid.UUID, query *models.APIPagingDto) (*models.ExternalWalletsResponse, error)
	UpdateExternalWalletByID(ctx context.Context, id, businessId uuid.UUID, data map[string]interface{}) error

	// fee
	GetMultipleFees(ctx context.Context, filter map[string]any) ([]*models.Fee, error)

	// gl account
	GetSingleGlAccount(ctx context.Context, filter map[string]any) (*models.GlAccount, error)
	// lien
	CreateLien(ctx context.Context, lien *models.Lien) (*models.Lien, error)
	GetLien(ctx context.Context, filter map[string]any) (*models.Lien, error)
	UpdateLienStatus(ctx context.Context, lienId uuid.UUID, status string) error

	// notification repo
	CreateNotification(ctx context.Context, notification *models.Notification) (*models.Notification, error)
	GetNotification(ctx context.Context, filter map[string]any) (*models.Notification, error)
	UpdateNotificationByID(ctx context.Context, id uuid.UUID, notification map[string]any) error
	UpdateManyNotificationsByID(ctx context.Context, ids []string, notification map[string]any) error
	GetAllNotifications(ctx context.Context, query *models.APIPagingDto, userId uuid.UUID) (*models.NotificationsResponse, error)

	// processor-data
	CreateProcessorData(ctx context.Context, processorData *models.ProcessorData) (*models.ProcessorData, error)
	GetProcessorData(ctx context.Context, filter map[string]interface{}) (*models.ProcessorData, error)
	GetAllProcessorData(ctx context.Context, businessId uuid.UUID, query *models.APIPagingDto) (*models.ProcessorDataResponse, error)

	// provider document
	CreateProviderDocument(ctx context.Context, providerDocument *models.ProviderDocument) (*models.ProviderDocument, error)
	GetProviderDocument(ctx context.Context, filter map[string]any) (*models.ProviderDocument, error)
	UpdateProviderDocumentById(ctx context.Context, id uuid.UUID, data map[string]any) error

	// transaction
	CreateTransaction(ctx context.Context, transaction *models.Transaction) (*models.Transaction, error)
	GetAllTransactions(ctx context.Context, businessId uuid.UUID, query *models.APIPagingDto) (*models.TransactionsResponse, error)
	GetTransaction(ctx context.Context, filter map[string]interface{}) (*models.Transaction, error)
	GetTransactionCompareAmounts(ctx context.Context, filter map[string]interface{}, amountField string, amount models.BigFloat, precisionLevel int) (*models.Transaction, error)
	UpdateTransactionByID(ctx context.Context, id uuid.UUID, txn *models.Transaction) error
	CreateTransactionWithProcessorData(ctx context.Context, transaction *models.Transaction, processorData *models.ProcessorData) (*models.Transaction, error)
	GetTransactionsByFilter(ctx context.Context, filter map[string]interface{}, query *models.APIPagingDto) (transactions []*models.Transaction, totalCount int64, err error)

	// user repo
	CreateUser(ctx context.Context, user *models.User) (*models.User, error)
	GetUserByID(ctx context.Context, id uuid.UUID) (*models.User, error)
	GetUserByEmail(ctx context.Context, email string) (*models.User, error)
	UpdateUserByID(ctx context.Context, id uuid.UUID, user *models.User) error
	UpdateUserFields(ctx context.Context, id uuid.UUID, data map[string]interface{}) error
	GetAllUsers(ctx context.Context, query *models.APIPagingDto) (*models.UsersResponse, error)
	GetUserFromJsonB(ctx context.Context, field, key, value string) (*models.User, error)
	GetSingleUser(ctx context.Context, filter map[string]interface{}) (*models.User, error)
}

func NewRepo(db *database.Database, log *logger.Logger) Operations {
	repo := Repo{
		Repo: db,
		log:  log,
	}

	return Operations(&repo)
}

func getPaginationInfo(query *models.APIPagingDto) (*models.APIPagingDto, int) {
	var offset int
	// load defaults
	if query.Page == 0 {
		query.Page = DEFAULTPAGE
	}
	if query.Limit == 0 {
		query.Limit = DEFAULTLIMIT
	}
	if query.Sort == "" {
		query.Sort = PageDefaultSortBy
	}
	if query.Direction == "" {
		query.Direction = PageDefaultSortDirectionDesc
	}

	if query.Page > 1 {
		offset = query.Limit * (query.Page - 1)
	}
	return query, offset
}

func getPagingInfo(query *models.APIPagingDto, count int) models.PagingInfo {
	var hasNextPage bool

	next := int64((query.Page * query.Limit) - count)
	if next < 0 && query.Limit > 0 {
		hasNextPage = true
	}

	pagingInfo := models.PagingInfo{
		TotalCount:  int64(count),
		HasNextPage: hasNextPage,
		Page:        int(query.Page),
	}

	return pagingInfo
}

type CursorData struct {
	FirstId        string
	FirstCreatedAt time.Time
	LastId         string
	LastCreatedAt  time.Time
}

func calculatePagination(isFirstPage bool, hasPagination bool, data CursorData, pointsNext bool) models.PaginationInfo {
	pagination := models.PaginationInfo{}
	nextCur := helpers.Map{}
	prevCur := helpers.Map{}
	if isFirstPage {
		if hasPagination {
			nextCur := helpers.CreateCursor(data.LastId, data.LastCreatedAt, true)
			pagination = GeneratePager(nextCur, nil)
		}
	} else {
		if pointsNext {
			// if pointing next, it always has prev but it might not have next
			if hasPagination {
				nextCur = helpers.CreateCursor(data.LastId, data.LastCreatedAt, true)
			}
			prevCur = helpers.CreateCursor(data.FirstId, data.FirstCreatedAt, false)
			pagination = GeneratePager(nextCur, prevCur)
		} else {
			// this is case of prev, there will always be nest, but prev needs to be calculated
			nextCur = helpers.CreateCursor(data.LastId, data.LastCreatedAt, true)
			if hasPagination {
				prevCur = helpers.CreateCursor(data.FirstId, data.FirstCreatedAt, false)
			}
			pagination = GeneratePager(nextCur, prevCur)
		}
	}
	return pagination
}

func GeneratePager(next helpers.Map, prev helpers.Map) models.PaginationInfo {
	return models.PaginationInfo{
		NextCursor: helpers.EncodeCursor(next),
		PrevCursor: helpers.EncodeCursor(prev),
	}
}

func getPaginationOperator(pointsNext bool, sortOrder string) (string, string) {
	if pointsNext && sortOrder == "asc" {
		return ">", ""
	}
	if pointsNext && sortOrder == "desc" {
		return "<", ""
	}
	if !pointsNext && sortOrder == "asc" {
		return "<", "desc"
	}
	if !pointsNext && sortOrder == "desc" {
		return ">", "asc"
	}

	return "", ""
}

func genWhere(filtered WhereObj) *WhereObj {
	switch filtered.condition {
	case "eq":
		filtered.condition = "="
	case "like":
		filtered.condition = "like"
		filtered.value = "%" + filtered.value.(string) + "%"
	case "in":
		filtered.condition = "in"
		filtered.value = strings.Split(filtered.value.(string), ",")
	case "ne":
		filtered.condition = "<>"
	case "gt":
		filtered.condition = ">"
	case "lt":
		filtered.condition = "<"
	}
	return &filtered
}

func getFilterFromQuery(filterValue string) []*WhereObj {
	filtered := parseFilterEntries(filterValue)
	for i := 0; i < len(filtered); i++ {
		present := filtered[i]
		filtered[i] = genWhere(*present)
	}
	return filtered
}

func parseMathEntries(math string) []*WhereObj {
	//budget|div|number_of_winners|gt|
	if math == "" {
		return nil
	}

	return nil
}

func parseFilterEntries(filter string) []*WhereObj {

	if filter == "" {
		return nil
	}
	splitFilter := strings.Split(filter, " ")
	var allWhereObj []*WhereObj
	for i := 0; i < len(splitFilter); i++ {
		data := strings.Split(splitFilter[i], "|")
		var obj WhereObj
		if len(data) > 2 {
			obj.field = data[0]
			obj.condition = data[1]
			obj.value = data[2]

		} else {
			obj = filterConditions(splitFilter[i])
		}
		allWhereObj = append(allWhereObj, &obj)
	}

	return allWhereObj
}

func buildWhere(db *gorm.DB, logic string, filters []*WhereObj) *gorm.DB {
	for _, filter := range filters {
		if logic == "or" {
			db = db.Or(fmt.Sprintf("%s %s ?", filter.field, filter.condition), filter.value)
		} else {
			db = db.Where(fmt.Sprintf("%s %s ?", filter.field, filter.condition), filter.value)
		}
	}
	return db
}

func filterConditions(filter string) WhereObj {
	var obj WhereObj

	var contains bool
	switch contains {
	case strings.Contains(filter, ":"):
		splitted := strings.Split(filter, ":")
		if len(splitted) == 2 {
			if string(splitted[1][0]) == "-" {
				obj = WhereObj{
					field:     splitted[0],
					condition: "ne",
					value:     splitted[1][1:len(splitted[1])],
				}
			} else {
				obj = WhereObj{
					field:     splitted[0],
					condition: "eq",
					value:     splitted[1],
				}
			}

		}
	}

	return obj
}
