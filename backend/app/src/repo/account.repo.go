package repo

import (
	"context"
	"errors"
	"fmt"
	"strings"
	"time"

	"github.com/google/uuid"

	"backend.app/src/common/message"
	"github.com/Vaulta-Inc/go-internals/common/helpers"
	"github.com/Vaulta-Inc/go-internals/models"
)

// CreateAccount adds an account record to the database
func (r *Repo) CreateAccount(ctx context.Context, account *models.Account) (*models.Account, error) {
	now := time.Now().UTC()
	account.CreatedAt = now
	account.UpdatedAt = &now
	db := r.Repo.BusinessDb.WithContext(ctx).Create(account)
	if db.Error != nil {
		r.log.Error("Basic::CreateAccount error: %v, (%v)", "", db.Error)
		if strings.Contains(db.Error.Error(), "duplicate key value") {
			return nil, errors.New("an error occurred")
		}
		return nil, errors.New("an error occurred")
	}
	return account, nil
}

// GetAccount gets a single account by the set field(s)
func (r *Repo) GetAccount(ctx context.Context, filter map[string]interface{}) (*models.Account, error) {
	var account models.Account
	db := r.Repo.BusinessDb.WithContext(ctx).Where(filter).Find(&account)
	if db.Error != nil {
		r.log.Error("Basic::GetAccount error: %v, (%v)", "record not found", db.Error)
		return &account, errors.New("something went wrong")
	}

	// means no record was found
	if account.Id == uuid.Nil {
		return nil, message.ErrAccountNotFound
	}

	return &account, nil
}

// UpdateAccountByID updates a single account by a given id
func (r *Repo) UpdateAccountByID(ctx context.Context, id uuid.UUID, data map[string]interface{}) error {
	if len(data) != 0 {
		data["updated_at"] = helpers.PointerTime(time.Now().UTC())

		db := r.Repo.BusinessDb.WithContext(ctx).Model(&models.Account{
			Id: id,
		}).UpdateColumns(data)
		if db.Error != nil {
			r.log.Error("Basic::UpdateAccountByID error: %v, (%v)", "update not successful", db.Error)
			return errors.New("update not successful")
		}
	}

	return nil
}

// GetAllAccounts GetAllCryptoWallets gets multiple accounts with pagination
func (r *Repo) GetAllAccounts(ctx context.Context, businessId uuid.UUID, query *models.APIPagingDto) (*models.AccountsResponse, error) {
	var accounts []*models.Account
	var count, queryCount int64
	queryInfo, _ := getPaginationInfo(query)

	isFirstPage := query.Cursor == ""
	pointsNext := false

	db := r.Repo.BusinessDb.WithContext(ctx).Model(&models.Account{}).Where("business_id = ?", businessId)
	filters := getFilterFromQuery(query.Filter)

	if query.Cursor != "" {
		decodedCursor, err := helpers.DecodeCursor(query.Cursor)
		if err != nil {
			return nil, err
		}
		pointsNext = decodedCursor["points_next"] == true
		operator, order := getPaginationOperator(pointsNext, query.Direction)
		whereStr := fmt.Sprintf("(created_at %s ? OR (created_at = ? AND id %s ?))", operator, operator)
		db = db.Where(whereStr, decodedCursor["created_at"], decodedCursor["created_at"], decodedCursor["id"])
		if order != "" {
			query.Direction = order
		}
	}

	db = buildWhere(db, query.Logic, filters)
	// then do counting of all
	db.Count(&count)

	db = db.Limit(queryInfo.Limit + 1).
		Order(fmt.Sprintf("accounts.%s %s", queryInfo.Sort, queryInfo.Direction)).
		Find(&accounts)
	db.Count(&queryCount)
	if db.Error != nil {
		r.log.Error("Basic::GetAllAccounts error: %v, (%v)", "record not found", db.Error)
		return nil, errors.New("record not found")
	}

	hasPagination := len(accounts) > queryInfo.Limit
	if hasPagination {
		accounts = accounts[:queryInfo.Limit]
	}

	if !isFirstPage && !pointsNext {
		accounts = helpers.Reverse(accounts)
	}
	var cursorData CursorData
	query.Limit = len(accounts)
	if query.Limit > 0 {
		cursorData.FirstId = accounts[0].Id.String()
		cursorData.LastId = accounts[query.Limit-1].Id.String()
		cursorData.FirstCreatedAt = accounts[0].CreatedAt
		cursorData.LastCreatedAt = accounts[query.Limit-1].CreatedAt
	}

	pageInfo := calculatePagination(isFirstPage, hasPagination, cursorData, pointsNext)
	pagingInfo := getPagingInfo(queryInfo, int(count))
	pagingInfo.NextCursor = pageInfo.NextCursor
	pagingInfo.PreviousCursor = pageInfo.PrevCursor

	return &models.AccountsResponse{
		Accounts: accounts,
		PageInfo: pagingInfo,
	}, nil

}

// CreateAccountDetail adds an account detail record to the database
func (r *Repo) CreateAccountDetail(ctx context.Context, accountDetail *models.AccountDetail) (*models.AccountDetail, error) {
	now := time.Now().UTC()
	accountDetail.CreatedAt = now
	accountDetail.UpdatedAt = &now
	db := r.Repo.BusinessDb.WithContext(ctx).Create(accountDetail)
	if db.Error != nil {
		r.log.Error("Basic::CreateAccountDetail error: %v, (%v)", "", db.Error)
		if strings.Contains(db.Error.Error(), "duplicate key value") {
			return nil, errors.New("an error occurred")
		}
		return nil, errors.New("an error occurred")
	}
	return accountDetail, nil
}

// GetAccountDetail gets a single account detail by the set field(s)
func (r *Repo) GetAccountDetail(ctx context.Context, filter map[string]interface{}) (*models.AccountDetail, error) {
	var accountDetail models.AccountDetail
	db := r.Repo.BusinessDb.WithContext(ctx).Where(filter).Find(&accountDetail)
	if db.Error != nil {
		r.log.Error("Basic::GetAccountDetail error: %v, (%v)", "record not found", db.Error)
		return &accountDetail, errors.New("something went wrong")
	}

	// means no record was found
	if accountDetail.Id == uuid.Nil {
		return nil, message.ErrAccountNotFound
	}

	return &accountDetail, nil
}

// UpdateAccountDetailByID updates a single account detail by a given id
func (r *Repo) UpdateAccountDetailByID(ctx context.Context, id uuid.UUID, data map[string]interface{}) error {
	if len(data) != 0 {
		data["updated_at"] = helpers.PointerTime(time.Now().UTC())

		db := r.Repo.BusinessDb.WithContext(ctx).Model(&models.AccountDetail{
			Id: id,
		}).UpdateColumns(data)
		if db.Error != nil {
			r.log.Error("Basic::UpdateAccountDetailByID error: %v, (%v)", "update not successful", db.Error)
			return errors.New("update not successful")
		}
	}

	return nil
}

// GetAllAccountDetails gets multiple account details with pagination
func (r *Repo) GetAllAccountDetails(ctx context.Context, businessId uuid.UUID, query *models.APIPagingDto) (*models.AccountDetailsResponse, error) {
	var accountDetails []*models.AccountDetail
	var count, queryCount int64
	queryInfo, _ := getPaginationInfo(query)

	isFirstPage := query.Cursor == ""
	pointsNext := false

	db := r.Repo.BusinessDb.WithContext(ctx).Model(&models.AccountDetail{}).Where("business_id = ?", businessId)
	filters := getFilterFromQuery(query.Filter)

	if query.Cursor != "" {
		decodedCursor, err := helpers.DecodeCursor(query.Cursor)
		if err != nil {
			return nil, err
		}
		pointsNext = decodedCursor["points_next"] == true
		operator, order := getPaginationOperator(pointsNext, query.Direction)
		whereStr := fmt.Sprintf("(created_at %s ? OR (created_at = ? AND id %s ?))", operator, operator)
		db = db.Where(whereStr, decodedCursor["created_at"], decodedCursor["created_at"], decodedCursor["id"])
		if order != "" {
			query.Direction = order
		}
	}

	db = buildWhere(db, query.Logic, filters)
	// then do counting of all
	db.Count(&count)

	db = db.Limit(queryInfo.Limit + 1).
		Order(fmt.Sprintf("account_details.%s %s", queryInfo.Sort, queryInfo.Direction)).
		Find(&accountDetails)
	db.Count(&queryCount)
	if db.Error != nil {
		r.log.Error("Basic::GetAllAccountDetails error: %v, (%v)", "record not found", db.Error)
		return nil, errors.New("record not found")
	}

	hasPagination := len(accountDetails) > queryInfo.Limit
	if hasPagination {
		accountDetails = accountDetails[:queryInfo.Limit]
	}

	if !isFirstPage && !pointsNext {
		accountDetails = helpers.Reverse(accountDetails)
	}
	var cursorData CursorData
	query.Limit = len(accountDetails)
	if query.Limit > 0 {
		cursorData.FirstId = accountDetails[0].Id.String()
		cursorData.LastId = accountDetails[query.Limit-1].Id.String()
		cursorData.FirstCreatedAt = accountDetails[0].CreatedAt
		cursorData.LastCreatedAt = accountDetails[query.Limit-1].CreatedAt
	}

	pageInfo := calculatePagination(isFirstPage, hasPagination, cursorData, pointsNext)
	pagingInfo := getPagingInfo(queryInfo, int(count))
	pagingInfo.NextCursor = pageInfo.NextCursor
	pagingInfo.PreviousCursor = pageInfo.PrevCursor

	return &models.AccountDetailsResponse{
		Details:  accountDetails,
		PageInfo: pagingInfo,
	}, nil

}
