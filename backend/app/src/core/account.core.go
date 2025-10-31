package core

import (
	"context"
	"errors"
	"fmt"
	"math/big"

	"github.com/Vaulta-Inc/go-internals/common/constants"
	"github.com/Vaulta-Inc/go-internals/common/helpers"
	"github.com/Vaulta-Inc/go-internals/integrations/banking"
	"github.com/Vaulta-Inc/go-internals/models"
	"github.com/Vaulta-Inc/go-internals/response"
	"github.com/google/uuid"

	"backend.app/src/common/constant"
	"backend.app/src/common/message"
	"backend.app/src/dtos"
)

// CreateAccount creates a new account for a business
func (c *Core) CreateAccount(ctx context.Context, data *dtos.CreateAccountDto, user *models.User, source *models.AuditSource) *response.Response {
	// check if business id exists on record
	business, err := c.repo.GetBusiness(ctx, helpers.Map{"id": user.BusinessId})
	if err != nil && err != message.ErrBusinessNotFound {
		return response.ServerError(err)
	}
	if business == nil {
		return response.BadRequest(message.ErrBusinessNotFound)
	}
	// confirm that business has been activated
	if business.Status != constants.BusinessStatusActive.ToString() {
		return response.BadRequest(message.ErrBusinessNotActive)
	}

	// confirm also that there is no existing account for this business and currency
	account, err := c.repo.GetAccount(ctx, helpers.Map{"business_id": user.BusinessId, "currency": data.Currency.ToString()})
	if err != nil && err != message.ErrAccountNotFound {
		return response.ServerError(err)
	}
	if account != nil {
		return response.BadRequest(message.ErrAccountForCurrencyAlreadyExists)
	}
	var accountDetail *models.AccountDetail
	// build new account object
	account = &models.Account{
		BusinessId: user.BusinessId,
		Currency:   data.Currency.ToString(),
	}
	// handle currency
	switch data.Currency {
	case constants.CurrencyNGN,
		constants.CurrencyUSD,
		constants.CurrencyZAR,
		constants.CurrencyXAF,
		constants.CurrencyGBP,
		constants.CurrencyEUR,
		constants.CurrencyXOF:
		account.Status = constants.AccountStatusActive.ToString()
		//accountDetail, err = c.createNGNAccount(ctx, business)
	default:
		return response.ServerError(message.ErrCurrencyNotYetImplemented)
	}
	// if err != nil {
	// 	return response.ServerError(err)
	// }
	// create an internal ledger for this account
	balanceId, err := c.createBalance(ctx, data.Currency, data.Currency.HasMinor(), user, source)
	if err != nil {
		return response.ServerError(err)
	}
	account.BalanceId = *balanceId

	// create new account
	account, err = c.repo.CreateAccount(ctx, account)
	if err != nil {
		return response.ServerError(err)
	}

	if accountDetail != nil {
		// create account detail
		accountDetail.AccountId = account.Id
		accountDetail.BusinessId = user.BusinessId
		accountDetail.Currency = data.Currency.ToString()

		newAccountDetail, err := c.repo.CreateAccountDetail(ctx, accountDetail)
		if err != nil {
			return response.ServerError(err)
		}
		// send notification to business
		if err = c.updateAccountWithNotification(ctx, account, newAccountDetail); err != nil {
			return response.ServerError(err)
		}
	}

	// add to audit log
	if err = c.logAccountCreated(ctx, user, data, account.Id, source); err != nil {
		c.log.Debug(">>>>> ERROR ADDING ACCOUNT CREATED ACTION TO AUDIT LOG: %v", err)
	}

	return response.Success(constants.AccountSuccessfullyCreated, account)
}

// CreateAccountRequest creates a new account request for a business
func (c *Core) CreateAccountRequest(ctx context.Context, data *dtos.CreateAccountDto, user *models.User, source *models.AuditSource) *response.Response {
	// check if business id exists on record
	business, err := c.repo.GetBusiness(ctx, helpers.Map{"id": user.BusinessId})
	if err != nil && err != message.ErrBusinessNotFound {
		return response.ServerError(err)
	}
	if business == nil {
		return response.BadRequest(message.ErrBusinessNotFound)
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
	balanceId, err := c.createBalance(ctx, data.Currency, data.Currency.HasMinor(), user, source)
	if err != nil {
		return response.ServerError(err)
	}

	// build new account object
	account = &models.Account{
		BusinessId: user.BusinessId,
		BalanceId:  *balanceId,
		Currency:   data.Currency.ToString(),
		Status:     constants.AccountStatusPending.ToString(),
	}

	account, err = c.repo.CreateAccount(ctx, account)
	if err != nil {
		return response.ServerError(err)
	}

	// create account creation approval request
	requestedBy := fmt.Sprintf("%s %s (%s)", user.FirstName, user.LastName, user.Email)
	if err = c.createApproval(ctx, constants.ApprovalTypeCreateAccount, "account", requestedBy, business.Id, account.Id); err != nil {
		return response.ServerError(err)
	}

	// add to audit log
	if err = c.logAccountCreated(ctx, user, data, account.Id, source); err != nil {
		c.log.Debug(">>>>> ERROR ADDING ACCOUNT CREATED ACTION TO AUDIT LOG: %v", err)
	}

	// send notification to slack channel
	message := fmt.Sprintf("%s with email %s, has just requested for an account (%s)", business.CompanyName, business.Email, data.Currency.ToString())
	if err = c.slack.ReportEvent(message, c.Config.NexusEventChannelId); err != nil {
		c.log.Debug(">>>>> ERROR SENDING SLACK MESSAGE: %v", err)
	}

	return response.Success(constants.AccountSuccessfullyCreated, account)
}

// GetSingleAccount gets a single account by its id
func (c *Core) GetSingleAccount(ctx context.Context, accountId uuid.UUID, user *models.User, source *models.AuditSource) *response.Response {
	account, err := c.repo.GetAccount(ctx, helpers.Map{"id": accountId, "business_id": user.BusinessId})
	if err != nil {
		return response.ServerError(err)
	}
	return response.Success(constants.AccountSuccessfullyFetched, parseToAccountResponseDto(account))
}

func parseToAccountResponseDto(account *models.Account) *dtos.AccountResponseDto {
	var defaultAccountDetails *dtos.AccountDetailDto
	if account.DefaultAccountDetails != nil {
		defaultAccountDetails = &dtos.AccountDetailDto{
			Id:                      account.DefaultAccountDetails.Id,
			AccountId:               account.DefaultAccountDetails.AccountId,
			Provider:                account.DefaultAccountDetails.Provider,
			AccountType:             account.DefaultAccountDetails.AccountType,
			Country:                 account.DefaultAccountDetails.Country,
			AccountName:             *account.DefaultAccountDetails.AccountName,
			AccountNumber:           *account.DefaultAccountDetails.AccountNumber,
			BankName:                *account.DefaultAccountDetails.BankName,
			CountryAccountType:      account.DefaultAccountDetails.CountryAccountType,
			CountryTransferCodeType: account.DefaultAccountDetails.CountryTransferCode,
			CountryTransferCode:     account.DefaultAccountDetails.IntlTransferCode,
			IntlTransferCodeType:    account.DefaultAccountDetails.IntlTransferCodeType,
			IntlTransferCode:        account.DefaultAccountDetails.IntlTransferCode,
			CreatedAt:               account.DefaultAccountDetails.CreatedAt,
			UpdatedAt:               account.DefaultAccountDetails.UpdatedAt,
		}

		if account.DefaultAccountDetails.BankAddress != nil {
			defaultAccountDetails.BankAddress = *account.DefaultAccountDetails.BankAddress
		}
	}

	var balance *dtos.BalanceDto
	if account.Balance != nil {
		currency := constants.Currency(account.Balance.Currency)
		floatAmount := func(amount *big.Float) float64 {
			amt, _ := amount.Float64()
			return amt
		}
		balance = &dtos.BalanceDto{
			Total:        floatAmount(account.Balance.Total.Float),
			LockedAmount: floatAmount(account.Balance.LockedAmount.Float),
			Available:    floatAmount(account.Balance.AvailableBalance.Float),
			Pending:      floatAmount(account.Balance.Pending.Float),
			Currency:     currency.ToString(),
			HasMinor:     currency.HasMinor(),
		}
	}
	return &dtos.AccountResponseDto{
		Id:                    account.Id,
		BusinessId:            account.BusinessId,
		Currency:              account.Currency,
		Status:                account.Status,
		CreatedAt:             account.CreatedAt,
		UpdatedAt:             account.UpdatedAt,
		DefaultAccountDetails: defaultAccountDetails,
		Balance:               balance,
	}
}

// GetAccounts gets multiple accounts with pagination
func (c *Core) GetAccounts(ctx context.Context, user *models.User, query *models.APIPagingDto) *response.Response {
	result, err := c.repo.GetAllAccounts(ctx, user.BusinessId, query)
	if err != nil {
		return response.ServerError(err)
	}

	// pre-allocate
	accountsResponseDto := make([]*dtos.AccountResponseDto, len(result.Accounts))
	// let's process each wallet
	for i, account := range result.Accounts {
		accountsResponseDto[i] = parseToAccountResponseDto(account)
	}

	// return results
	results := dtos.AccountsResponseDto{
		Accounts: accountsResponseDto,
		PageInfo: result.PageInfo,
	}

	return response.Success(constants.AccountsSuccessfullyFetched, results)
}

// processAnchorVirtualNubanCreated method used to create a virtual account as received from anchor's webhook
func (c *Core) processAnchorVirtualNubanCreated(ctx context.Context, event *banking.AnchorVirtualNubanDto) *response.Response {
	data := event.Data.Relationships
	existingAccountDetails, err := c.repo.GetAccountDetail(ctx, helpers.Map{"virtual_account_id": data.VirtualAccount.Data.Id})
	if err != nil && !errors.Is(err, message.ErrAccountDetailNotFound) {
		return response.ServerError(err)
	}
	if existingAccountDetails != nil {
		return response.BadRequest(message.ErrVirtualAccountAlreadyExists)
	}
	// get business provider
	businessProvider, err := c.repo.GetBusinessProvider(ctx, helpers.Map{"provider_id": data.Customer.Data.Id, "provider": constants.ProviderAnchor})
	if err != nil {
		return response.ServerError(err)
	}
	// get account
	account, err := c.repo.GetAccount(ctx, helpers.Map{"business_id": businessProvider.BusinessId, "currency": constants.CurrencyNGN})
	if err != nil {
		return response.ServerError(err)
	}
	if account.Status == constants.AccountStatusActive.ToString() {
		return response.BadRequest(message.ErrAccountAlreadyActivated)
	}
	var accountName, accountNumber, bankName, bankCode string

	for _, include := range event.Included {
		if include.Type == "VirtualNuban" {
			accountName = include.Attributes.AccountName
			accountNumber = include.Attributes.AccountNumber
			bankName = include.Attributes.Bank.Name
			bankCode = include.Attributes.Bank.NipCode
		}

	}
	// create account details
	accountDetailObject := models.AccountDetail{
		BusinessId:              account.BusinessId,
		Currency:                account.Currency,
		AccountId:               account.Id,
		Provider:                constants.ProviderAnchor.String(),
		SettlementAccountId:     data.SettlementAccount.Data.Id,
		SettlementAccountType:   data.SettlementAccount.Data.Type,
		VirtualAccountId:        data.VirtualAccount.Data.Id,
		AccountType:             constants.AccountTypeDeposit.String(),
		Country:                 string(constants.CountryNG),
		AccountName:             &accountName,
		AccountNumber:           &accountNumber,
		BankName:                &bankName,
		CountryTransferCodeType: helpers.PointerString("bank-code"),
		CountryTransferCode:     &bankCode,
	}

	newAccountDetail, err := c.repo.CreateAccountDetail(ctx, &accountDetailObject)
	if err != nil {
		return response.ServerError(err)
	}

	if err = c.updateAccountWithNotification(ctx, account, newAccountDetail); err != nil {
		return response.ServerError(err)
	}

	return response.Success(constant.Success, nil)
}

// updateAccountWithNotification updates the account with the new account detail and sends a notification to the user
func (c *Core) updateAccountWithNotification(ctx context.Context, account *models.Account, accountDetail *models.AccountDetail) error {
	// update with virtual account info and activate
	err := c.repo.UpdateAccountByID(ctx, accountDetail.AccountId, helpers.Map{"status": constants.AccountStatusActive, "default_account_details_id": accountDetail.Id})
	if err != nil {
		return err
	}

	// send account activation notification to user
	if err = c.sendAccountActivatedNotification(ctx, accountDetail, account.BusinessId, account.Currency); err != nil {
		c.log.Debug(">>>>>> sendAccountActivatedNotification Error : %v", err)
	}

	return nil
}

// sendAccountActivatedNotification sends a notification to the business when an account is activated
// it includes the account name, account number, bank name, business name, email, currency
// and a subject for the email
func (c *Core) sendAccountActivatedNotification(ctx context.Context, account *models.AccountDetail, businessId uuid.UUID, currency string) error {
	business, err := c.repo.GetBusiness(ctx, helpers.Map{"id": businessId})
	if err != nil {
		return err
	}
	content := map[string]any{
		"accountName":   account.AccountName,
		"accountNumber": account.AccountNumber,
		"bankName":      account.BankName,
		"firstName":     business.CompanyName,
		"email":         business.Email,
		"currency":      currency,
		"subject":       fmt.Sprintf("%s Account Activated", currency),
	}
	user := &models.NotificationUser{
		Email: business.Email,
	}
	return c.SendNotification(ctx, user, constant.NotificationTemplateAccountActivated, content)
}
