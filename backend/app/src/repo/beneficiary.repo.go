package repo

import (
	"context"
	"errors"
	"fmt"
	"strings"
	"time"

	"backend.app/src/common/message"
	"github.com/Vaulta-Inc/go-internals/common/helpers"
	"github.com/Vaulta-Inc/go-internals/models"
	"github.com/google/uuid"
)

// CreateBeneficiary adds a new beneficiary to the database
func (r *Repo) CreateBeneficiary(ctx context.Context, beneficiary *models.Beneficiary) (*models.Beneficiary, error) {
	now := time.Now().UTC()
	beneficiary.CreatedAt = now
	beneficiary.UpdatedAt = &now
	db := r.Repo.BusinessDb.WithContext(ctx).Table("beneficiaries").Create(beneficiary)
	if db.Error != nil {
		r.log.Error("Basic::CreateBeneficiary error: %v, (%v)", "", db.Error)
		if strings.Contains(db.Error.Error(), "duplicate key value") {
			return nil, errors.New("an error occurred")
		}
		return nil, errors.New("an error occurred")
	}
	return beneficiary, nil
}

// GetBeneficiary gets a single beneficiary by the set field(s)
func (r *Repo) GetBeneficiary(ctx context.Context, filter map[string]any) (*models.Beneficiary, error) {
	var beneficiary models.Beneficiary
	db := r.Repo.BusinessDb.WithContext(ctx).Table("beneficiaries").Where(filter)
	db = db.Find(&beneficiary)
	if db.Error != nil {
		r.log.Error("Basic::GetBeneficiary error: %v, (%v)", "record not found", db.Error)
		return &beneficiary, errors.New("something went wrong")
	}

	// means no record was found
	if beneficiary.Id == uuid.Nil {
		return nil, message.ErrBeneficiaryNotFound
	}

	return &beneficiary, nil
}

// UpdateBeneficiaryByID updates a single beneficiary by a given id
func (r *Repo) UpdateBeneficiaryByID(ctx context.Context, id uuid.UUID, beneficiary *models.Beneficiary) error {
	now := time.Now().UTC()
	beneficiary.UpdatedAt = &now
	db := r.Repo.BusinessDb.WithContext(ctx).Table("beneficiaries").Model(&models.Beneficiary{
		Id: id,
	}).UpdateColumns(beneficiary)
	if db.Error != nil {
		r.log.Error("Basic::UpdateBeneficiaryByID error: %v, (%v)", "update not successful", db.Error)
		return errors.New("update not successful")
	}

	return nil
}

// DeleteBeneficiary deletes beneficiary(s) based on the set struct
func (r *Repo) DeleteBeneficiary(ctx context.Context, entity *models.Beneficiary) error {
	db := r.Repo.BusinessDb.WithContext(ctx).Table("beneficiaries").Delete(entity)
	if db.Error != nil {
		r.log.Error("Basic::DeleteBeneficiary error: %v, (%v)", "delete not successful", db.Error)
		return errors.New("delete not successful")
	}

	return nil
}

// GetAllBeneficiaries gets multiple beneficiaries with pagination
func (r *Repo) GetAllBeneficiaries(ctx context.Context, businessId uuid.UUID, query *models.APIPagingDto) (*models.BeneficiariesResponse, error) {
	var beneficiaries []*models.Beneficiary
	var count, queryCount int64
	query, _ = getPaginationInfo(query)

	isFirstPage := query.Cursor == ""
	pointsNext := false

	db := r.Repo.BusinessDb.WithContext(ctx).Where("business_id = ?", businessId).Table("beneficiaries")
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

	db = db.Limit(query.Limit + 1).
		Order(fmt.Sprintf("beneficiaries.%s %s", query.Sort, query.Direction)).
		Find(&beneficiaries)
	db.Count(&queryCount)
	if db.Error != nil {
		r.log.Error("Basic::GetAll error: %v, (%v)", "record not found", db.Error)
		return nil, errors.New("record not found")
	}

	hasPagination := len(beneficiaries) > query.Limit
	if hasPagination {
		beneficiaries = beneficiaries[:query.Limit]
	}

	if !isFirstPage && !pointsNext {
		beneficiaries = helpers.Reverse(beneficiaries)
	}
	var cursorData CursorData
	query.Limit = len(beneficiaries)
	if query.Limit > 0 {
		cursorData.FirstId = beneficiaries[0].Id.String()
		cursorData.LastId = beneficiaries[query.Limit-1].Id.String()
		cursorData.FirstCreatedAt = beneficiaries[0].CreatedAt
		cursorData.LastCreatedAt = beneficiaries[query.Limit-1].CreatedAt
	}

	pageInfo := calculatePagination(isFirstPage, hasPagination, cursorData, pointsNext)
	pagingInfo := getPagingInfo(query, int(count))
	pagingInfo.NextCursor = pageInfo.NextCursor
	pagingInfo.PreviousCursor = pageInfo.PrevCursor

	return &models.BeneficiariesResponse{
		Beneficiaries: beneficiaries,
		PageInfo:      pagingInfo,
	}, nil

}
