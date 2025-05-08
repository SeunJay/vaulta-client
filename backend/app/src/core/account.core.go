package core

import (
	"context"
	"errors"
	"time"

	"github.com/google/uuid"

	"backend.app/src/common/message"
	"backend.app/src/dtos"
	"github.com/Vaulta-Inc/go-internals/common/constants"
	"github.com/Vaulta-Inc/go-internals/common/helpers"
	"github.com/Vaulta-Inc/go-internals/models"
	"github.com/Vaulta-Inc/go-internals/response"
)

// CreateAccount creates a new account for a business
func (c *Core) CreateAccount(ctx context.Context, data *dtos.CreateAccountDto, user *models.User, source *models.AuditSource) *response.Response {
	// check if business id exists on record
	business, err := c.repo.GetBusiness(ctx, helpers.Map{"id": user.BusinessId})
	if err != nil {
		return response.ServerError(err)
	}
	// confirm that business has been activated
	if business.Status != constants.BusinessStatusActive.ToString() {
		return response.BadRequest(message.ErrBusinessNotActive)
	}

	// confirm also that there is no existing account for this business and currency
	account, err := c.repo.GetAccount(ctx, helpers.Map{"business_id": user.BusinessId, "currency": data.Currency.ToString()})
	if err != nil && !errors.Is(err, message.ErrAccountNotFound) {
		return response.ServerError(err)
	}
	if account != nil {
		return response.BadRequest(message.ErrAccountForCurrencyAlreadyExists)
	}

	// create an internal ledger for this account
	balanceId, err := c.createBalance(ctx, data.Currency, data.Currency.HasMinor())
	if err != nil {
		return response.ServerError(err)
	}

	// build new account object
	account = &models.Account{
		BusinessId: user.BusinessId,
		BalanceId:  *balanceId,
		Currency:   data.Currency.ToString(),
		Status:     constants.AccountStatusInActive.ToString(),
	}

	account, err = c.repo.CreateAccount(ctx, account)
	if err != nil {
		return response.ServerError(err)
	}

	// add to audit log
	if err = c.logAccountCreated(ctx, user, data, account.Id, source); err != nil {
		c.log.Debug(">>>>> ERROR ADDING ACCOUNT CREATED ACTION TO AUDIT LOG: %v", err)
	}

	return response.Success(constants.AccountSuccessfullyCreated, account)
}

// GetSingleAccount gets a single account by its id
func (c *Core) GetSingleAccount(ctx context.Context, accountId uuid.UUID, user *models.User, source *models.AuditSource) *response.Response {
	account, err := c.repo.GetAccount(ctx, helpers.Map{"id": accountId, "business_id": user.BusinessId})
	if err != nil {
		return response.ServerError(err)
	}

	var accountDetail *models.AccountDetail
	// check if we have a default account details set, if not, we create one,
	// else, fetch the details of the default account details
	if account.DefaultAccountDetailsId == nil {
		resp := c.createAccountDetails(ctx, account, user, source)
		if resp.Error == nil {
			// extract account detail from the response
			accountDetail = resp.Data.(*models.AccountDetail)

			// set the update values to account object - to avoid another db call
			account.DefaultAccountDetailsId = &accountDetail.Id
			account.Status = constants.AccountStatusActive.ToString()
			account.UpdatedAt = helpers.PointerTime(time.Now().UTC())

			// update account on db, since we now have a default account detail
			err = c.repo.UpdateAccountByID(ctx, account.Id, helpers.Map{"default_account_details_id": accountDetail.Id, "status": constants.AccountStatusActive.ToString()})
			if err != nil {
				return response.ServerError(err)
			}
		}
	} else {
		accountDetail, err = c.repo.GetAccountDetail(ctx, helpers.Map{"id": *account.DefaultAccountDetailsId, "account_id": accountId})
		if err != nil {
			return response.BadRequest(message.ErrAccountDetailNotFound)
		}
	}

	// create a dto response for this
	responseData := parseToAccountResponseDto(account, accountDetail)

	return response.Success(constants.AccountSuccessfullyFetched, responseData)
}

func parseToAccountResponseDto(account *models.Account, accountDetail *models.AccountDetail) *dtos.AccountResponseDto {
	return &dtos.AccountResponseDto{
		Id:                      account.Id,
		BusinessId:              account.BusinessId,
		BalanceId:               account.BalanceId,
		DefaultAccountDetailsId: account.DefaultAccountDetailsId,
		Currency:                account.Currency,
		Status:                  account.Status,
		CreatedAt:               account.CreatedAt,
		UpdatedAt:               account.UpdatedAt,
		DefaultAccountDetails: dtos.AccountDetailDto{
			Id:                      accountDetail.Id,
			AccountId:               accountDetail.AccountId,
			Provider:                accountDetail.Provider,
			AccountType:             accountDetail.AccountType,
			Country:                 accountDetail.Country,
			AccountName:             accountDetail.AccountName,
			AccountNumber:           accountDetail.AccountNumber,
			BankName:                accountDetail.BankName,
			BankAddress:             accountDetail.BankAddress,
			CountryAccountType:      accountDetail.CountryAccountType,
			CountryTransferCodeType: accountDetail.CountryTransferCode,
			CountryTransferCode:     accountDetail.IntlTransferCode,
			IntlTransferCodeType:    accountDetail.IntlTransferCodeType,
			IntlTransferCode:        accountDetail.IntlTransferCode,
			CreatedAt:               accountDetail.CreatedAt,
			UpdatedAt:               accountDetail.UpdatedAt,
		},
	}
}

// GetAccounts gets multiple accounts with pagination
func (c *Core) GetAccounts(ctx context.Context, user *models.User, query *models.APIPagingDto, source *models.AuditSource) *response.Response {
	result, err := c.repo.GetAllAccounts(ctx, user.BusinessId, query)
	if err != nil {
		return response.ServerError(err)
	}

	return response.Success(constants.AccountsSuccessfullyFetched, result)
}

// createAccountDetails creates a new account details for a business
func (c *Core) createAccountDetails(ctx context.Context, account *models.Account, user *models.User, source *models.AuditSource) *response.Response {
	// check if business id exists on record
	business, err := c.repo.GetBusiness(ctx, helpers.Map{"id": user.BusinessId})
	if err != nil {
		return response.ServerError(err)
	}
	// confirm that business has been activated
	if business.Status != constants.BusinessStatusActive.ToString() {
		return response.BadRequest(message.ErrBusinessNotActive)
	}

	provider := constants.ProviderVaulta // default provider. remove when integration with partners is done

	// generate mock data for account details
	currency := constants.Currency(account.Currency)
	accountDetail := models.GenerateMockAccountDetails(account.Id, currency, provider, business.CompanyName, business.City)
	if accountDetail == nil {
		return response.BadRequest(message.ErrGenerateMockAccountDetailsFailed(currency, provider))
	}

	accountDetail, err = c.repo.CreateAccountDetail(ctx, accountDetail)
	if err != nil {
		return response.ServerError(err)
	}

	data := struct {
		AccountId uuid.UUID `json:"account_id"`
		Currency  string    `json:"currency"`
		Provider  string    `json:"provider"`
	}{
		AccountId: account.Id,
		Currency:  account.Currency,
		Provider:  provider.String(),
	}
	// add to audit log
	if err = c.logAccountDetailCreated(ctx, user, data, accountDetail.Id, source); err != nil {
		c.log.Debug(">>>>> ERROR ADDING ACCOUNT DETAIL CREATED ACTION TO AUDIT LOG: %v", err)
	}

	return response.Success(constants.AccountDetailSuccessfullyCreated, accountDetail)
}

func (c *Core) GetSingleAccountDetail(ctx context.Context, accountDetailId, businessId uuid.UUID) *response.Response {
	account, err := c.repo.GetAccountDetail(ctx, helpers.Map{"id": accountDetailId, "business_id": businessId})
	if err != nil {
		return response.ServerError(err)
	}

	return response.Success(constants.AccountDetailSuccessfullyFetched, account)
}

// GetAccountDetails gets multiple account details with pagination
func (c *Core) GetAccountDetails(ctx context.Context, user *models.User, query *models.APIPagingDto) *response.Response {
	result, err := c.repo.GetAllAccountDetails(ctx, user.BusinessId, query)
	if err != nil {
		return response.ServerError(err)
	}

	return response.Success(constants.AccountDetailsSuccessfullyFetched, result)
}
