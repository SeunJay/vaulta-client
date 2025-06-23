package core

import (
	"context"
	"encoding/json"

	"backend.app/src/common/constant"
	"backend.app/src/common/message"
	"backend.app/src/dtos"
	"github.com/Vaulta-Inc/go-internals/common/constants"
	"github.com/Vaulta-Inc/go-internals/common/helpers"
	"github.com/Vaulta-Inc/go-internals/integrations/banking"
	"github.com/Vaulta-Inc/go-internals/models"
	"github.com/Vaulta-Inc/go-internals/response"
)

// create ngn account
func (c *Core) createNGNAccount(ctx context.Context, business *models.Business) (*models.AccountDetail, error) {
	// ensure business has a nigerian with a valid bvn as one if its directors
	bvnDirector, err := c.businessHasDirectorWithBvn(ctx, business)
	if err != nil {
		return nil, err
	}
	if bvnDirector == nil {
		return nil, message.ErrBusinessNeedsNGNDirector
	}

	/// TODO !!! multiple NGN accounts would be created for all available NGN account providers

	// if c.Config.AppEnv != "prod" {
	// 	bvnDirector.Bvn = helpers.PointerString(helpers.GenerateRandomNumber(11))
	// }

	// var providerId, providerComment *string
	// // check if business is already created with provider
	// existingBusinessProvider, err := c.repo.GetBusinessProvider(ctx, helpers.Map{"business_id": business.Id, "provider": constants.ProviderAnchor.String()})
	// if err != nil && err != message.ErrBusinessProviderNotFound {
	// 	return nil, err
	// }
	// if existingBusinessProvider == nil {
	// 	// check if business already created
	// 	anchorCustomers, err := c.banking.Anchor.GetBusinessCustomers()
	// 	if err != nil {
	// 		return nil, err
	// 	}
	// 	// check if business customer already exists
	// 	for _, customer := range anchorCustomers {
	// 		if customer.Attributes.Contact.Email.General == business.Email {
	// 			providerId = &customer.Id
	// 			break
	// 		}
	// 	}
	// 	if providerId == nil {
	// 		// create new business customer
	// 		anchorData, err := c.banking.Anchor.CreateBusinessCustomer(business, *bvnDirector.Bvn, []*models.Director{bvnDirector})
	// 		if err != nil {
	// 			return nil, err
	// 		}
	// 		providerId = &anchorData.Id
	// 	}

	// 	// create business provider on business
	// 	businessProvider := models.BusinessProvider{
	// 		BusinessId: business.Id,
	// 		Provider:   constants.ProviderAnchor.String(),
	// 		ProviderId: *providerId,
	// 		KYBStatus:  constants.AccountStatusPending.ToString(),
	// 		Comment:    providerComment,
	// 	}

	// 	if _, err = c.repo.CreateBusinessProvider(ctx, &businessProvider); err != nil {
	// 		return nil, err
	// 	}

	// }

	// create virtual account on anchor
	anchorVirtualAccount, err := c.banking.Anchor.CreateVirtualAccount(c.Config.AnchorVaultaMasterAccount, &banking.AnchorCreateVirtualNubanDto{
		AccountName: business.CompanyName,
		Reference:   business.Id.String(),
		Email:       business.Email,
		Description: business.Description,
		Bvn:         *bvnDirector.Bvn,
	})

	// create account details object
	accountDetailObject := models.AccountDetail{
		Provider:                constants.ProviderAnchor.String(),
		ProviderReference:       anchorVirtualAccount.Id,
		AccountType:             anchorVirtualAccount.Type,
		Country:                 string(constants.CountryNG),
		AccountName:             &anchorVirtualAccount.Attributes.AccountName,
		AccountNumber:           &anchorVirtualAccount.Attributes.AccountNumber,
		BankName:                &anchorVirtualAccount.Attributes.Bank.Name,
		CountryTransferCodeType: helpers.PointerString("bank-code"),
		CountryTransferCode:     &anchorVirtualAccount.Attributes.Bank.NipCode,
	}

	return &accountDetailObject, err
}

// create ngn account
func (c *Core) requestNGNAccount(ctx context.Context, business *models.Business) error {
	// ensure business has a nigerian with a valid bvn as one if its directors
	bvnDirector, err := c.businessHasDirectorWithBvn(ctx, business)
	if err != nil {
		return err
	}
	if bvnDirector == nil {
		return message.ErrBusinessNeedsNGNDirector
	}

	/// TODO !!! multiple NGN accounts would be created for all available NGN account providers

	// check if business is already created with provider
	existingBusinessProvider, err := c.repo.GetBusinessProvider(ctx, helpers.Map{"business_id": business.Id, "provider": constants.ProviderAnchor.String()})
	if err != nil && err != message.ErrBusinessProviderNotFound {
		return err
	}
	if existingBusinessProvider != nil {
		return message.ErrAccountRequestFailed
	}
	if c.Config.AppEnv != "prod" {
		bvnDirector.Bvn = helpers.PointerString(helpers.GenerateRandomNumber(11))
	}

	// check if business already created
	anchorCustomers, err := c.banking.Anchor.GetBusinessCustomers()
	if err != nil {
		return err
	}
	var providerId, providerComment *string
	// check if business customer already exists
	for _, customer := range anchorCustomers {
		if customer.Attributes.Contact.Email.General == business.Email {
			providerId = &customer.Id
			break
		}
	}
	if providerId == nil {
		// create new business customer
		anchorData, err := c.banking.Anchor.CreateBusinessCustomer(business, *bvnDirector.Bvn, []*models.Director{bvnDirector})
		if err != nil {
			return err
		}
		providerId = &anchorData.Id
	}

	// create business provider on business
	businessProvider := models.BusinessProvider{
		BusinessId: business.Id,
		Provider:   constants.ProviderAnchor.String(),
		ProviderId: *providerId,
		KYBStatus:  constants.AccountStatusPending.ToString(),
		Comment:    providerComment,
	}

	if _, err = c.repo.CreateBusinessProvider(ctx, &businessProvider); err != nil {
		return err
	}

	return nil
}

func (c *Core) businessHasDirectorWithBvn(ctx context.Context, business *models.Business) (*models.Director, error) {
	var bvnDirector *models.Director
	directors, err := c.repo.GetMultipleDirectors(ctx, helpers.Map{"business_id": business.Id, "citizenship": constants.CountryNG.ToString()})
	if err != nil {
		return nil, err
	}

	for _, director := range directors {
		if director.Bvn != nil {
			bvnDirector = director
			break
		}
	}

	return bvnDirector, nil
}

// GetAllBanks get all nigerian banks
func (c *Core) GetAllBanks(ctx context.Context) *response.Response {
	var banks []*models.BankInfo
	// check on redis
	storedBanks, _ := c.redisService.JsonGet(ctx, constant.RedisKeyBankingAllBanks.ToString())
	if storedBanks != nil {
		s := []byte(storedBanks.(string))
		json.Unmarshal(s, &banks)

		// return stored banks
		return response.Success(constant.BanksFetchedSuccessfully, banks)
	}

	// get all banks from anchor
	anchorBanks, err := c.banking.Anchor.GetBanks()
	if err != nil {
		return response.ServerError(err)
	}

	for _, bank := range anchorBanks {
		b := &models.BankInfo{
			Name:     bank.Attributes.Name,
			BankCode: bank.Attributes.NipCode,
		}
		banks = append(banks, b)
	}

	// add to redis
	c.redisService.JsonSetArray(ctx, constant.RedisKeyBankingAllBanks.ToString(), banks)

	return response.Success(constant.BanksFetchedSuccessfully, banks)
}

// VerifyAccountNumber resolve bank name and account info for an NGN account number
func (c *Core) VerifyAccountNumber(ctx context.Context, data *dtos.VerifyAccountNumberDto) *response.Response {
	accountInfo, err := c.banking.Anchor.VerifyAccountNumber(data.BankCode, data.AccountNumber)
	if err != nil {
		return response.ServerError(err)
	}

	accountData := &dtos.VerifiedAccountDto{
		AccountName:   accountInfo.Attributes.AccountName,
		AccountNumber: accountInfo.Attributes.AccountNumber,
		BankCode:      accountInfo.Attributes.Bank.NipCode,
		BankName:      accountInfo.Attributes.Bank.Name,
	}
	return response.Success(constant.AccountNumberVerifiedSuccessfully, accountData)
}
