package core

import (
	"context"

	"github.com/google/uuid"

	"backend.app/src/common/message"
	"github.com/Vaulta-Inc/go-internals/common/constants"
	"github.com/Vaulta-Inc/go-internals/common/helpers"
	"github.com/Vaulta-Inc/go-internals/models"
	"github.com/Vaulta-Inc/go-internals/response"
)

// createAccountDetails creates a new account details for a business
func (c *Core) createAccountDetails(ctx context.Context, account *models.Account, user *models.User, source *models.AuditSource) *response.Response {
	// get business details - for an account to have been created, it implies that the business is active
	business, err := c.repo.GetBusiness(ctx, helpers.Map{"id": user.BusinessId})
	if err != nil {
		return response.ServerError(err)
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
