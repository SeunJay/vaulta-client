package core

import (
	"context"

	"backend.app/src/common/constant"
	"backend.app/src/common/message"
	"backend.app/src/dtos"
	"github.com/Vaulta-Inc/go-internals/common/constants"
	"github.com/Vaulta-Inc/go-internals/common/helpers"
	"github.com/Vaulta-Inc/go-internals/models"
	"github.com/Vaulta-Inc/go-internals/objects"
	"github.com/Vaulta-Inc/go-internals/response"
	"github.com/google/uuid"
)

// CreateBeneficiary creates a new beneficiary for a business
func (c *Core) CreateBeneficiary(ctx context.Context, data *dtos.CreateBeneficiaryDto, user *models.User, source *models.AuditSource) *response.Response {
	// check if business id exists on record
	business, err := c.repo.GetBusiness(ctx, helpers.Map{"id": user.BusinessId})
	if err != nil {
		return response.ServerError(err)
	}
	// confirm that business has been activated
	if business.Status != constants.BusinessStatusActive.ToString() {
		return response.BadRequest(message.ErrBusinessNotActive)
	}
	filter := helpers.Map{
		"account_number": data.AccountNumber,
		"payment_method": data.PaymentMethod,
		"currency":       data.Currency,
		"country":        data.Country,
		"business_id":    business.Id,
	}
	if data.PaymentMethod == constants.PaymentMethodMobileMoney {
		delete(filter, "account_number")
		filter["mobile_number"] = data.MobileNumber
		filter["momo_provider"] = data.MomoProvider
	}

	// check if beneficiary already created
	existingBeneficiary, err := c.repo.GetBeneficiary(ctx, filter)
	if err != nil && err != message.ErrBeneficiaryNotFound {
		return response.ServerError(err)
	}

	if existingBeneficiary != nil {
		return response.BadRequest(message.ErrBeneficiaryAlreadyExists)
	}
	country, err := c.getCountryFromCurrencySettings(ctx, data.Country, data.Currency)
	if err != nil {
		c.log.Info("an error occurred while getting country settings : %v", err)
	}
	validationData := mapCreateBeneficiaryToValidateData(data, country.Prefix)
	// validate based on payment method
	if err = c.validateBeneficiaryDto(validationData); err != nil {
		return response.BadRequest(err)
	}
	beneficiaryObject := &models.Beneficiary{
		BusinessId:    user.BusinessId,
		Status:        constant.BeneficiaryStatusActive.ToString(),
		Currency:      data.Currency.ToString(),
		Country:       data.Country.ToString(),
		AccountName:   data.AccountName,
		AccountNumber: data.AccountNumber,
		BankName:      data.BankName,
		BankAddress:   data.BankAddress,
		PaymentMethod: data.PaymentMethod.IsString(),
		RoutingNumber: data.RoutingNumber,
		SwiftCode:     data.SwiftCode,
		BankCode:      data.BankCode,
		SortCode:      data.SortCode,
		Address:       data.Address,
		State:         data.State,
		City:          data.City,
		ZipCode:       data.ZipCode,
		Email:         data.Email,
		MomoProvider:  data.MomoProvider,
		MobileNumber:  data.MobileNumber,
	}
	if data.AccountType != nil {
		beneficiaryObject.AccountType = helpers.PointerString(data.AccountType.String())
	}

	// create beneficiary with partner
	provider, providerId, err := c.createBeneficiaryWithProvider(beneficiaryObject)
	if err != nil {
		return response.ServerError(err)
	}

	// create new beneficiary
	newBeneficiary, err := c.repo.CreateBeneficiary(ctx, beneficiaryObject)
	if err != nil {
		return response.ServerError(err)
	}
	if providerId != nil {
		// create beneficiary provider
		beneficiaryProvider := &models.BeneficiaryProvider{
			Provider:      *provider,
			ProviderId:    *providerId,
			ProviderType:  constants.Provider(*provider).String(),
			BusinessId:    newBeneficiary.BusinessId,
			BeneficiaryId: newBeneficiary.Id,
		}

		if _, err = c.repo.CreateBeneficiaryProvider(ctx, beneficiaryProvider); err != nil {
			return response.ServerError(err)
		}
	}

	// log beneficiary created
	if err = c.logBeneficiaryCreated(ctx, user, data, newBeneficiary.Id, source); err != nil {
		c.log.Debug(">>>>> ERROR ADDING BENEFICIARY CREATED ACTION TO AUDIT LOG: %v", err)
	}
	return response.Success(constant.BeneficiaryCreatedSuccessfully, newBeneficiary)
}
func (c *Core) getCountryFromCurrencySettings(ctx context.Context, country constants.Country, currency constants.Currency) (objects.Country, error) {
	// get currency settings
	currencySetting, err := c.getSingleCurrencySetting(ctx, currency)
	if err != nil {
		return objects.Country{}, err
	}
	var result objects.Country
	for _, countrySettings := range currencySetting.Countries {
		if countrySettings.Code == country {
			result = countrySettings
			break
		}
	}
	return result, nil
}
func (c *Core) createBeneficiaryWithProvider(beneficiary *models.Beneficiary) (*string, *string, error) {
	var provider, providerId string
	if beneficiary.PaymentMethod == constants.PaymentMethodNUBAN.IsString() {
		counterParty, err := c.banking.Anchor.CreateCounterParty(beneficiary.AccountNumber, beneficiary.AccountName, *beneficiary.BankCode)
		if err != nil {
			c.log.Debug("error creating counter party: %v", err)
			return nil, nil, err
		}
		provider = constants.ProviderAnchor.String()
		providerId = counterParty.Id

		return &provider, &providerId, nil
	}

	return nil, nil, nil
}

func (c *Core) UpdateBeneficiary(ctx context.Context, beneficiaryId uuid.UUID, data *dtos.UpdateBeneficiaryDto, user *models.User, source *models.AuditSource) *response.Response {
	beneficiary, err := c.repo.GetBeneficiary(ctx, helpers.Map{"id": beneficiaryId, "business_id": user.BusinessId})
	if err != nil {
		return response.ServerError(err)
	}

	validateData, updateData := mapUpdateBeneficiaryToValidateData(data, beneficiary)
	if err = c.validateBeneficiaryDto(validateData); err != nil {
		return response.BadRequest(err)
	}

	if data.BankName != nil {
		updateData.BankName = *data.BankName
	}

	if err = c.repo.UpdateBeneficiaryByID(ctx, beneficiaryId, &updateData); err != nil {
		return response.ServerError(err)
	}
	// log beneficiary created
	if err = c.logBeneficiaryUpdated(ctx, user, data, beneficiaryId, source); err != nil {
		c.log.Debug(">>>>> ERROR ADDING BENEFICIARY UPDATED ACTION TO AUDIT LOG: %v", err)
	}
	return response.Success(constant.BeneficiaryUpdatedSuccessfully, nil)
}

// GetSingleBeneficiary get a single beneficiary for a business
func (c *Core) GetSingleBeneficiary(ctx context.Context, beneficiaryId uuid.UUID, user *models.User) *response.Response {
	beneficiary, err := c.repo.GetBeneficiary(ctx, helpers.Map{"id": beneficiaryId, "business_id": user.BusinessId})
	if err != nil {
		return response.ServerError(err)
	}
	return response.Success(constant.BeneficiaryFetchedSuccessfully, beneficiary)
}

// GetAllBeneficiaries gets all beneficiaries with pagination
func (c *Core) GetAllBeneficiaries(ctx context.Context, user *models.User, query *models.APIPagingDto) *response.Response {
	result, err := c.repo.GetAllBeneficiaries(ctx, user.BusinessId, query)
	if err != nil {
		return response.ServerError(err)
	}
	return response.Success(constant.BeneficiariesFetchedSuccessfully, result)
}

// DeleteBeneficiary deletes an existing beneficiary for a business
func (c *Core) DeleteBeneficiary(ctx context.Context, beneficiaryId uuid.UUID, user *models.User, source *models.AuditSource) *response.Response {
	beneficiary, err := c.repo.GetBeneficiary(ctx, helpers.Map{"id": beneficiaryId, "business_id": user.BusinessId})
	if err != nil {
		return response.ServerError(err)
	}

	if err = c.repo.DeleteBeneficiary(ctx, &models.Beneficiary{Id: beneficiary.Id, BusinessId: user.BusinessId}); err != nil {
		return response.ServerError(err)
	}

	// log beneficiary created
	if err = c.logBeneficiaryDeleted(ctx, user, beneficiary, beneficiaryId, source); err != nil {
		c.log.Debug(">>>>> ERROR ADDING BENEFICIARY DELETED ACTION TO AUDIT LOG: %v", err)
	}
	return response.Success(constant.BeneficiaryDeletedSuccessfully, nil)
}

// validateBeneficiaryDto validate a beneficiary data object
func (c *Core) validateBeneficiaryDto(data *dtos.ValidateBeneficiaryDto) error {
	var err error
	// validate based on payment method
	switch data.PaymentMethod {
	case constants.PaymentMethodACH, constants.PaymentMethodWire:
		err = data.IsACHOrWire()
	case constants.PaymentMethodNUBAN:
		err = data.IsNuban()
	case constants.PaymentMethodSwift:
		err = data.IsSwift()
	case constants.PaymentMethodSEPA:
		err = data.IsSepa()
	case constants.PaymentMethodFasterPayment:
		err = data.IsFasterPayment()
	case constants.PaymentMethodBankTransfer:
		// ensure bank is one of the supported banks
		if !c.ZarBankIsSupported(context.Background(), data.BankName) {
			return message.ErrBankNotSupported(data.BankName)
		}
		err = data.IsLighting()
	case constants.PaymentMethodBankAccount, constants.PaymentMethodMobileMoney:
		err = data.IsMomoOrBankAccount()
		// no need for a default because an enum is what is being used
	}
	return err
}

func (c *Core) ZarBankIsSupported(ctx context.Context, bankName string) bool {
	supportedBanks, err := c.getAllZARBanks(ctx)
	if err != nil {
		return false
	}
	for _, bank := range supportedBanks {
		if bank.Name == bankName {
			return true
		}
	}
	return false
}

// mapCreateBeneficiaryToValidateData maps a create beneficiary data object to a validate
// data object
func mapCreateBeneficiaryToValidateData(data *dtos.CreateBeneficiaryDto, phonePrefix string) *dtos.ValidateBeneficiaryDto {
	dataMapped := &dtos.ValidateBeneficiaryDto{
		Currency:      data.Currency,
		Country:       data.Country,
		AccountName:   data.AccountName,
		AccountNumber: data.AccountNumber,
		BankAddress:   data.BankAddress,
		AccountType:   data.AccountType,
		PaymentMethod: data.PaymentMethod,
		RoutingNumber: data.RoutingNumber,
		SwiftCode:     data.SwiftCode,
		BankCode:      data.BankCode,
		SortCode:      data.SortCode,
		Address:       data.Address,
		State:         data.State,
		City:          data.City,
		ZipCode:       data.ZipCode,
		Email:         data.Email,
		BankName:      data.BankName,
		MobileNumber:  data.MobileNumber,
		MomoProvider:  data.MomoProvider,
		PhonePrefix:   phonePrefix,
	}

	return dataMapped
}

// mapUpdateBeneficiaryToValidateData maps a update beneficiary data object to a validate
// data object
func mapUpdateBeneficiaryToValidateData(data *dtos.UpdateBeneficiaryDto, beneficiary *models.Beneficiary) (*dtos.ValidateBeneficiaryDto, models.Beneficiary) {
	accountType := beneficiary.AccountType
	accountTypeConstant := constants.AccountType(*accountType)
	// default with existing data
	validationData := dtos.ValidateBeneficiaryDto{
		Currency:      constants.Currency(beneficiary.Currency),
		Country:       constants.Country(beneficiary.Currency),
		AccountNumber: beneficiary.AccountNumber,
		BankAddress:   beneficiary.BankAddress,
		AccountType:   &accountTypeConstant,
		PaymentMethod: constants.PaymentMethod(beneficiary.PaymentMethod),
		RoutingNumber: beneficiary.RoutingNumber,
		SwiftCode:     beneficiary.SwiftCode,
		BankCode:      beneficiary.BankCode,
		SortCode:      beneficiary.SortCode,
		Address:       beneficiary.Address,
		State:         beneficiary.State,
		City:          beneficiary.City,
		ZipCode:       beneficiary.ZipCode,
		Email:         beneficiary.Email,
	}
	var updateBeneficiary models.Beneficiary
	// fetch update data
	if data.Currency != nil {
		validationData.Currency = *data.Currency
		updateBeneficiary.Currency = data.Currency.ToString()
	}
	if data.Country != nil {
		validationData.Country = *data.Country
		updateBeneficiary.Country = data.Country.ToString()
	}
	if data.AccountNumber != nil {
		validationData.AccountNumber = *data.AccountNumber
		updateBeneficiary.AccountNumber = *data.AccountNumber
	}
	if data.BankAddress != nil {
		validationData.BankAddress = data.BankAddress
		updateBeneficiary.BankAddress = data.BankAddress
	}
	if data.AccountType != nil {
		validationData.AccountType = data.AccountType
		updateBeneficiary.AccountType = helpers.PointerString(data.AccountType.String())
	}
	if data.PaymentMethod != nil {
		validationData.PaymentMethod = *data.PaymentMethod
		updateBeneficiary.PaymentMethod = data.PaymentMethod.IsString()
	}
	if data.RoutingNumber != nil {
		validationData.RoutingNumber = data.RoutingNumber
		updateBeneficiary.RoutingNumber = data.RoutingNumber
	}
	if data.SwiftCode != nil {
		validationData.SwiftCode = data.SwiftCode
		updateBeneficiary.SwiftCode = data.SwiftCode
	}
	if data.BankCode != nil {
		validationData.BankCode = data.BankCode
		updateBeneficiary.BankCode = data.BankCode
	}
	if data.SortCode != nil {
		validationData.SortCode = data.SortCode
		updateBeneficiary.SortCode = data.SortCode
	}
	if data.Address != nil {
		validationData.Address = data.Address
		updateBeneficiary.Address = data.Address
	}
	if data.State != nil {
		validationData.State = data.State
		updateBeneficiary.State = data.State
	}
	if data.City != nil {
		validationData.City = data.City
		updateBeneficiary.City = data.City
	}
	if data.ZipCode != nil {
		validationData.ZipCode = data.ZipCode
		updateBeneficiary.ZipCode = data.ZipCode
	}
	if data.Email != nil {
		validationData.Email = data.Email
		updateBeneficiary.Email = data.Email
	}

	return &validationData, updateBeneficiary
}
