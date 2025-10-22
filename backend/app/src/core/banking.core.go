package core

import (
	"context"
	"encoding/json"
	"fmt"
	"strings"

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
		BusinessId:              business.Id,
		Currency:                constants.CurrencyNGN.ToString(),
		SettlementAccountId:     c.Config.AnchorVaultaMasterAccount,
		SettlementAccountType:   banking.AnchorAccountTypeDepositAccount.ToString(),
		Provider:                constants.ProviderAnchor.String(),
		VirtualAccountId:        anchorVirtualAccount.Id,
		AccountType:             string(constants.AccountTypeVirtual),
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

func (c *Core) GetAllBanksByCountry(ctx context.Context, country constants.Country) *response.Response {
	var banks []*models.BankInfo
	// check on redis
	redisKey := constant.RedisKeyBankingAllBanksByCountryPrefix.ToString() + country.ToString()
	storedBanks := c.redisService.GetValue(ctx, redisKey)
	if storedBanks != "" {
		s := []byte(storedBanks)
		json.Unmarshal(s, &banks)

		// return stored banks
		return response.Success(constant.BanksFetchedSuccessfully, banks)
	}
	var err error
	switch country {
	case constants.CountryNG:
		banks, err = c.getAllNGNBanks(ctx)
	case constants.CountryZA:
		banks, err = c.getAllZARBanks(ctx)
	default:
		return response.BadRequest(message.ErrCountryNotYetSupported)
	}
	if err != nil {
		return response.ServerError(err)
	}
	return response.Success(constant.BanksFetchedSuccessfully, banks)

}

// GetAllBanks get all nigerian banks
func (c *Core) getAllNGNBanks(ctx context.Context) ([]*models.BankInfo, error) {
	var banks []*models.BankInfo
	// check on redis
	storedBanks := c.redisService.GetValue(ctx, constant.RedisKeyBankingAllNGNBanks.ToString())
	if storedBanks != "" {
		s := []byte(storedBanks)
		json.Unmarshal(s, &banks)

		// return stored banks
		return banks, nil
	}

	// get all banks from anchor
	anchorBanks, err := c.banking.Anchor.GetBanks()
	if err != nil {
		return nil, err
	}

	for _, bank := range anchorBanks {
		b := &models.BankInfo{
			Name:     bank.Attributes.Name,
			BankCode: bank.Attributes.NipCode,
		}
		banks = append(banks, b)
	}

	// add to redis
	err = c.redisService.JsonSetArray(ctx, constant.RedisKeyBankingAllNGNBanks.ToString(), banks)
	if err != nil {
		c.log.Error("error storing banks in redis: %v", err)
	}

	return banks, nil
}

// getAllZARBanks get all supported south african banks
func (c *Core) getAllZARBanks(ctx context.Context) ([]*models.BankInfo, error) {
	var banks []*models.BankInfo
	// check on redis
	storedBanks := c.redisService.GetValue(ctx, constant.RedisKeyBankingAllZARBanks.ToString())
	if storedBanks != "" {
		s := []byte(storedBanks)
		json.Unmarshal(s, &banks)

		// return stored banks
		return banks, nil
	}

	// get all banks from mmava pay
	mavaPayBanks, err := c.banking.MavaPay.GetBanks(constants.CountryZA)
	if err != nil {
		return nil, err
	}
	if mavaPayBanks == nil {
		return nil, message.ErrFailedToFetchBanks
	}
	for _, bank := range mavaPayBanks.ZA {
		b := &models.BankInfo{
			Name: bank,
		}
		banks = append(banks, b)
	}

	// add to redis
	err = c.redisService.JsonSetArray(ctx, constant.RedisKeyBankingAllZARBanks.ToString(), banks)
	if err != nil {
		c.log.Error("error storing banks in redis: %v", err)
	}

	return banks, nil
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

// VerifyMobileMoneyNumber mobile money and account info for  XAF and XOF mobile number
func (c *Core) VerifyMobileMoneyNumber(ctx context.Context, data *dtos.VerifyMobileMoneyDto) *response.Response {
	// extract prefix from mobile number
	sentPrefix := helpers.PointerToString(&data.PhoneNumber)[:4]
	if data.CountryCode.IsValidPrefix(sentPrefix) {
		return response.BadRequest(message.ErrInvalidPhonePrefix(sentPrefix))
	}

	accountInfo, err := c.banking.MagmaSend.AccountCheck(&banking.MagmaSendAccountCheck{
		CountryCode:  data.CountryCode.ToString(),
		PhoneNumber:  data.PhoneNumber,
		Channel:      banking.MagmaSendPaymentChannelMobileMoney.ToString(),
		OperatorCode: strings.ToUpper(fmt.Sprintf("%s_%s", data.MomoProvider.ToString(), data.CountryCode)),
	})
	if err != nil {
		return response.ServerError(err)
	}

	accountData := &dtos.VerifiedAccountDto{
		AccountName: accountInfo.Data.Name,
	}
	return response.Success(constant.AccountNumberVerifiedSuccessfully, accountData)
}
