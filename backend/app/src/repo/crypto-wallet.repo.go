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

// CreateCryptoWallet adds a crypto wallet record to the database
func (r *Repo) CreateCryptoWallet(ctx context.Context, cryptoWallet *models.CryptoWallet) (*models.CryptoWallet, error) {
	now := time.Now().UTC()
	cryptoWallet.CreatedAt = now
	cryptoWallet.UpdatedAt = &now
	db := r.Repo.BusinessDb.WithContext(ctx).Create(cryptoWallet)
	if db.Error != nil {
		r.log.Error("Basic::CreateCryptoWallet error: %v, (%v)", "", db.Error)
		if strings.Contains(db.Error.Error(), "duplicate key value") {
			return nil, errors.New("an error occurred")
		}
		return nil, errors.New("an error occurred")
	}
	return cryptoWallet, nil
}

// GetCryptoWallet gets a single crypto wallet by the set field(s)
func (r *Repo) GetCryptoWallet(ctx context.Context, filter map[string]interface{}) (*models.CryptoWallet, error) {
	var cryptoWallet models.CryptoWallet
	db := r.Repo.BusinessDb.WithContext(ctx).Where(filter).Preload("Balance").Find(&cryptoWallet)
	if db.Error != nil {
		r.log.Error("Basic::GetCryptoWallet error: %v, (%v)", "record not found", db.Error)
		return &cryptoWallet, errors.New("something went wrong")
	}

	// means no record was found
	if cryptoWallet.Id == uuid.Nil {
		return nil, message.ErrCryptoWalletNotFound
	}

	return &cryptoWallet, nil
}

// UpdateCryptoWalletByID updates a single crypto wallet by a given id
func (r *Repo) UpdateCryptoWalletByID(ctx context.Context, id uuid.UUID, data map[string]interface{}) error {
	if len(data) != 0 {
		data["updated_at"] = helpers.PointerTime(time.Now().UTC())

		db := r.Repo.BusinessDb.WithContext(ctx).Model(&models.CryptoWallet{
			Id: id,
		}).UpdateColumns(data)
		if db.Error != nil {
			r.log.Error("Basic::UpdateCryptoWalletByID error: %v, (%v)", "update not successful", db.Error)
			return errors.New("update not successful")
		}
	}

	return nil
}

// GetAllCryptoWallets gets multiple crypto wallets with pagination
func (r *Repo) GetAllCryptoWallets(ctx context.Context, businessId uuid.UUID, query *models.APIPagingDto) (*models.CryptoWalletsResponse, error) {
	var cryptoWallets []*models.CryptoWallet
	var queryCount int64
	queryInfo, _ := getPaginationInfo(query)

	isFirstPage := query.Cursor == ""
	pointsNext := false

	db := r.Repo.BusinessDb.WithContext(ctx).Model(&models.CryptoWallet{}).Where("business_id = ?", businessId)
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

	db = db.Limit(queryInfo.Limit + 1).
		Order(fmt.Sprintf("crypto_wallets.%s %s", queryInfo.Sort, queryInfo.Direction)).Preload("Balance").
		Find(&cryptoWallets)
	db.Count(&queryCount)
	if db.Error != nil {
		r.log.Error("Basic::GetAllCryptoWallets error: %v, (%v)", "record not found", db.Error)
		return nil, errors.New("record not found")
	}

	hasPagination := len(cryptoWallets) > queryInfo.Limit
	if hasPagination {
		cryptoWallets = cryptoWallets[:queryInfo.Limit]
	}

	if !isFirstPage && !pointsNext {
		cryptoWallets = helpers.Reverse(cryptoWallets)
	}
	var cursorData CursorData
	query.Limit = len(cryptoWallets)
	if query.Limit > 0 {
		cursorData.FirstId = cryptoWallets[0].Id.String()
		cursorData.LastId = cryptoWallets[query.Limit-1].Id.String()
		cursorData.FirstCreatedAt = cryptoWallets[0].CreatedAt
		cursorData.LastCreatedAt = cryptoWallets[query.Limit-1].CreatedAt
	}

	pageInfo := calculatePagination(isFirstPage, hasPagination, cursorData, pointsNext)
	pagingInfo := getPagingInfo(queryInfo, int(queryCount))
	pagingInfo.NextCursor = pageInfo.NextCursor
	pagingInfo.PreviousCursor = pageInfo.PrevCursor

	return &models.CryptoWalletsResponse{
		CryptoWallets: cryptoWallets,
		PageInfo:      pagingInfo,
	}, nil

}

func (r *Repo) CheckIfCryptoWalletExists(ctx context.Context, filter map[string]interface{}) (bool, error) {
	var cryptoWallet *models.CryptoWallet
	db := r.Repo.BusinessDb.WithContext(ctx).
		Select("id"). // only select id field
		Where(filter).Debug().
		Take(&cryptoWallet)
	if db.Error != nil {
		return false, errors.New("record not found")
	}
	if cryptoWallet.Id == uuid.Nil {
		return false, nil
	}
	return true, nil
}
