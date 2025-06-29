package core

import (
	"context"
	"fmt"
	"time"

	"github.com/lib/pq"

	"backend.app/src/common/message"
	"backend.app/src/dtos"

	constant "github.com/Vaulta-Inc/go-internals/common/constants"
	"github.com/Vaulta-Inc/go-internals/common/helpers"
	"github.com/Vaulta-Inc/go-internals/models"
	"github.com/Vaulta-Inc/go-internals/response"
)

// SubmitCompanyInformation used to submit a company's information
func (c *Core) SubmitCompanyInformation(ctx context.Context, data *dtos.CompanyInformationDto, user *models.User, source *models.AuditSource) *response.Response {
	// get business
	business, err := c.repo.GetBusiness(ctx, helpers.Map{"id": user.BusinessId})
	if err != nil {
		return response.ServerError(err)
	}
	// confirm email is confirmed and registration level
	if !business.KYB.EmailConfirmed || business.RegistrationLevel < 1 {
		return response.BadRequest(message.ErrBusinessEmailNotConfirmedYet)
	}

	// ensure company information had not been previously submitted
	if business.KYB.BusinessInformation.CompanyInformation != nil {
		return response.BadRequest(message.ErrCompanyInformationAlreadySubmitted)
	}

	// ensure regulatory body is sent if regulated
	if data.IsRegulated && data.RegulatoryBody == nil {
		return response.BadRequest(message.ErrRegulatoryBodyIsRequired)
	}

	incDate := helpers.StringToDate(data.IncorporationDate, constant.TimeLayout1)
	var countries []string
	for i := 0; i < len(data.ClientCountries); i++ {
		countries = append(countries, string(data.ClientCountries[i]))
	}

	kybData := business.KYB

	kybData.BusinessInformation.CompanyInformation = &models.KYBDecisionData{
		Status: string(constant.KYBDecisionSubmitted),
		History: []models.DecisionData{
			{
				Decision:    string(constant.KYBDecisionSubmitted),
				SubmittedAt: time.Now().UTC(),
				SubmittedBy: fmt.Sprintf("%s %s", user.FirstName, user.LastName),
			},
		},
	}
	kybData = startKyb(kybData)

	update := models.Business{
		RegistrationType:       data.RegistrationType.ToString(),
		IncorporationNumber:    data.IncorporationNumber,
		IncorporationDate:      &incDate,
		ClientCountries:        pq.StringArray(countries),
		CountryOfIncorporation: data.CountryOfIncorporation,
		TaxNumber:              data.TaxNumber,
		KYB:                    kybData,
	}

	if business.Status != constant.BusinessStatusUndergoingKYB.ToString() {
		update.Status = constant.BusinessStatusUndergoingKYB.ToString()
	}

	if data.PreviousCompanyName != nil {
		update.PreviousCompanyName = data.PreviousCompanyName
	}

	if data.IsRegulated {
		update.RegulatoryBody = data.RegulatoryBody
	}
	// submit company info proper
	if err = c.repo.UpdateBusinessByID(ctx, business.Id, &update); err != nil {
		return response.ServerError(err)
	}
	// add to audit log
	if err = c.logCompanyInformationSubmitted(ctx, user, data, business.Id, source); err != nil {
		c.log.Debug(">>>>> ERROR ADDING COMPANY INFORMATION SUBMITTED ACTION TO AUDIT LOG: %v", err)
	}

	// send event to slack
	if err = c.slack.ReportEvent(c.getUserEventDetails(user, business, "submitted company information"), c.Config.NexusEventChannelId); err != nil {
		c.log.Debug(">>>>> ERROR SENDING SLACK MESSAGE: %v", err)
	}

	return response.Success(constant.CompanyInformationSuccessfullySubmitted, nil)
}

func (c *Core) getUserEventDetails(user *models.User, business *models.Business, action string) string {
	return fmt.Sprintf("%s %s (%s) with %s role has just %s for business (%s) with email - %s", user.FirstName, user.LastName, user.Email, user.Role, action, business.CompanyName, business.Email)
}

// ReSubmitCompanyInformation used to re-submit a company's information
func (c *Core) ReSubmitCompanyInformation(ctx context.Context, data *dtos.ReSubmitCompanyInformationDto, user *models.User, source *models.AuditSource) *response.Response {
	// get business
	business, err := c.repo.GetBusiness(ctx, helpers.Map{"id": user.BusinessId})
	if err != nil {
		return response.ServerError(err)
	}
	// confirm email is confirmed and registration level
	if !business.KYB.EmailConfirmed || business.RegistrationLevel < 1 {
		return response.BadRequest(message.ErrBusinessEmailNotConfirmedYet)
	}

	// ensure company information had not been previously submitted
	if business.KYB.BusinessInformation.CompanyInformation == nil {
		return response.BadRequest(message.ErrCompanyInformationNotSubmitted)
	}

	// disallow update during incorporation number verification
	if business.KYB.IncorporationNumberVerificationStatus == string(constant.KYBDecisionVerificationSubmitted) {
		return response.BadRequest(message.ErrVerificationAlreadyInProgress)
	}

	// ensure company information has not been approved
	if business.KYB.BusinessInformation.CompanyInformation.Status == constant.KYBDecisionApproved.ToString() {
		return response.BadRequest(message.ErrCompanyInfoAlreadyApproved)
	}
	incNumberApproved := business.KYB.IncorporationNumberVerificationStatus == string(constant.KYBDecisionApproved)
	// // ensure regulatory body is sent if regulated
	if data.IsRegulated && data.RegulatoryBody == nil {
		return response.BadRequest(message.ErrRegulatoryBodyIsRequired)
	}

	update := models.Business{}

	var incDate time.Time
	if data.IncorporationDate != nil && !incNumberApproved {
		incDate = helpers.StringToDate(*data.IncorporationDate, constant.TimeLayout1)
		update.IncorporationDate = &incDate
	}

	if len(data.ClientCountries) > 0 && !incNumberApproved {
		var countries []string
		for i := 0; i < len(data.ClientCountries); i++ {
			countries = append(countries, string(data.ClientCountries[i]))
		}
		update.ClientCountries = pq.StringArray(countries)
	}

	if data.RegistrationType != nil && !incNumberApproved {
		update.RegistrationType = data.RegistrationType.ToString()
	}

	if data.CountryOfIncorporation != nil && !incNumberApproved {
		update.CountryOfIncorporation = *data.CountryOfIncorporation
	}

	if data.IncorporationNumber != nil && !incNumberApproved {
		update.IncorporationNumber = *data.IncorporationNumber
	}

	if data.TaxNumber != nil && !incNumberApproved {
		update.TaxNumber = *data.TaxNumber
	}

	kybData := business.KYB
	companyInfo := kybData.BusinessInformation.CompanyInformation
	companyInfo.Status = string(constant.KYBDecisionReSubmitted)
	decision := models.DecisionData{
		Decision:    string(constant.KYBDecisionReSubmitted),
		SubmittedAt: time.Now().UTC(),
		SubmittedBy: fmt.Sprintf("%s %s", user.FirstName, user.LastName),
	}
	companyInfo.History = append(companyInfo.History, decision)
	kybData.BusinessInformation.CompanyInformation = companyInfo
	update.KYB = kybData

	if data.PreviousCompanyName != nil && !incNumberApproved {
		update.PreviousCompanyName = data.PreviousCompanyName
	}

	if data.IsRegulated && !incNumberApproved {
		update.RegulatoryBody = data.RegulatoryBody
	}

	// submit company info proper
	if err = c.repo.UpdateBusinessByID(ctx, business.Id, &update); err != nil {
		return response.ServerError(err)
	}

	// add to audit log
	if err = c.logCompanyInformationReSubmitted(ctx, user, data, business.Id, source); err != nil {
		c.log.Debug(">>>>> ERROR ADDING COMPANY INFORMATION RE-SUBMITTED ACTION TO AUDIT LOG: %v", err)
	}

	// send event to slack
	if err = c.slack.ReportEvent(c.getUserEventDetails(user, business, "re submitted company information"), c.Config.NexusEventChannelId); err != nil {
		c.log.Debug(">>>>> ERROR SENDING SLACK MESSAGE: %v", err)
	}

	return response.Success(constant.CompanyInformationSuccessfullyReSubmitted, nil)
}

// SubmitCompanyTransactionProfile used to submit a company's transaction profile
func (c *Core) SubmitCompanyTransactionProfile(ctx context.Context, data *dtos.TransactionProfileDto, user *models.User, source *models.AuditSource) *response.Response {
	// get business
	business, err := c.repo.GetBusiness(ctx, helpers.Map{"id": user.BusinessId})
	if err != nil {
		return response.ServerError(err)
	}
	// confirm email is confirmed and registration level
	if !business.KYB.EmailConfirmed || business.RegistrationLevel < 1 {
		return response.BadRequest(message.ErrBusinessEmailNotConfirmedYet)
	}

	// ensure transaction profile had not been previously submitted
	if business.KYB.BusinessInformation.TransactionProfile != nil {
		return response.BadRequest(message.ErrCompanyTransactionProfileSubmitted)
	}

	var currencies []string
	for i := 0; i < len(data.ExpectedTransactionCurrencies); i++ {
		currencies = append(currencies, string(data.ExpectedTransactionCurrencies[i]))
	}

	kybData := business.KYB
	kybData.BusinessInformation.TransactionProfile = &models.KYBDecisionData{
		Status: string(constant.KYBDecisionSubmitted),
		History: []models.DecisionData{
			{
				Decision:    string(constant.KYBDecisionSubmitted),
				SubmittedAt: time.Now().UTC(),
				SubmittedBy: fmt.Sprintf("%s %s", user.FirstName, user.LastName),
			},
		},
	}
	kybData = startKyb(kybData)

	update := models.Business{
		PurposeOfAccount:              data.PurposeOfAccount,
		SourceOfFunds:                 data.SourceOfFund,
		ExpectedTransactionCurrencies: pq.StringArray(currencies),
		ExpectedMonthlyTurnover:       data.ExpectedMonthlyTurnover.ToString(),
		ExpectedAnnualTurnover:        data.ExpectedAnnualTurnover.ToString(),
		NumberOfMonthlyTransactions:   data.NumberOfMonthlyTransactions.ToString(),
		KYB:                           kybData,
	}

	if business.Status != constant.BusinessStatusUndergoingKYB.ToString() {
		update.Status = constant.BusinessStatusUndergoingKYB.ToString()
	}

	// submit company info proper
	if err = c.repo.UpdateBusinessByID(ctx, business.Id, &update); err != nil {
		return response.ServerError(err)
	}
	// add to audit log
	if err = c.logCompanyTransactionProfileSubmitted(ctx, user, data, business.Id, source); err != nil {
		c.log.Debug(">>>>> ERROR ADDING TRANSACTION PROFILE SUBMITTED ACTION TO AUDIT LOG: %v", err)
	}

	// send event to slack
	if err = c.slack.ReportEvent(c.getUserEventDetails(user, business, "submitted transaction profile"), c.Config.NexusEventChannelId); err != nil {
		c.log.Debug(">>>>> ERROR SENDING SLACK MESSAGE: %v", err)
	}

	return response.Success(constant.TransactionProfileSuccessfullySubmitted, nil)
}

func startKyb(kybData models.BusinessKYB) models.BusinessKYB {
	if kybData.StartedAt == nil {
		now := time.Now().UTC()
		kybData.StartedAt = &now
	}
	return kybData
}

// ReSubmitTransactionProfile used to re-submit a company's transaction profile
func (c *Core) ReSubmitTransactionProfile(ctx context.Context, data *dtos.ResubmitTransactionProfileDto, user *models.User, source *models.AuditSource) *response.Response {
	// get business
	business, err := c.repo.GetBusiness(ctx, helpers.Map{"id": user.BusinessId})
	if err != nil {
		return response.ServerError(err)
	}
	// confirm email is confirmed and registration level
	if !business.KYB.EmailConfirmed || business.RegistrationLevel < 1 {
		return response.BadRequest(message.ErrBusinessEmailNotConfirmedYet)
	}

	// ensure transaction profile has been previously submitted
	if business.KYB.BusinessInformation.TransactionProfile == nil {
		return response.BadRequest(message.ErrTransactionProfileNotSubmitted)
	}

	// ensure transaction profile has not been approved
	if business.KYB.BusinessInformation.TransactionProfile.Status == constant.KYBDecisionApproved.ToString() {
		return response.BadRequest(message.ErrTransactionProfileAlreadyApproved)
	}

	update := models.Business{}
	if len(data.ExpectedTransactionCurrencies) > 0 {
		var currencies []string
		for i := 0; i < len(data.ExpectedTransactionCurrencies); i++ {
			currencies = append(currencies, string(data.ExpectedTransactionCurrencies[i]))
		}
		update.ExpectedTransactionCurrencies = pq.StringArray(currencies)
	}

	if data.PurposeOfAccount != nil {
		update.PurposeOfAccount = *data.PurposeOfAccount
	}

	if data.SourceOfFund != nil {
		update.SourceOfFunds = *data.SourceOfFund
	}

	if data.ExpectedMonthlyTurnover != nil {
		update.ExpectedMonthlyTurnover = data.ExpectedMonthlyTurnover.ToString()
	}

	if data.NumberOfMonthlyTransactions != nil {
		update.NumberOfMonthlyTransactions = data.NumberOfMonthlyTransactions.ToString()
	}

	if data.ExpectedAnnualTurnover != nil {
		update.ExpectedAnnualTurnover = data.ExpectedAnnualTurnover.ToString()
	}

	kybData := business.KYB
	txnProfile := kybData.BusinessInformation.TransactionProfile
	txnProfile.Status = string(constant.KYBDecisionReSubmitted)
	decision := models.DecisionData{
		Decision:    string(constant.KYBDecisionReSubmitted),
		SubmittedAt: time.Now().UTC(),
		SubmittedBy: fmt.Sprintf("%s %s", user.FirstName, user.LastName),
	}
	txnProfile.History = append(txnProfile.History, decision)
	kybData.BusinessInformation.TransactionProfile = txnProfile
	update.KYB = kybData

	// submit company info proper
	if err = c.repo.UpdateBusinessByID(ctx, business.Id, &update); err != nil {
		return response.ServerError(err)
	}

	// add to audit log
	if err = c.logTransactionProfileReSubmitted(ctx, user, data, business.Id, source); err != nil {
		c.log.Debug(">>>>> ERROR ADDING TRANSACTION PROFILE RE-SUBMITTED ACTION TO AUDIT LOG: %v", err)
	}

	// send event to slack
	if err = c.slack.ReportEvent(c.getUserEventDetails(user, business, "re submitted transaction profile"), c.Config.NexusEventChannelId); err != nil {
		c.log.Debug(">>>>> ERROR SENDING SLACK MESSAGE: %v", err)
	}

	return response.Success(constant.TransactionProfileSuccessfullySubmitted, nil)
}

// SubmitEntityAddress used to submit a company's address
func (c *Core) SubmitEntityAddress(ctx context.Context, data *dtos.EntityAddressDto, user *models.User, source *models.AuditSource) *response.Response {
	// get business
	business, err := c.repo.GetBusiness(ctx, helpers.Map{"id": user.BusinessId})
	if err != nil {
		return response.ServerError(err)
	}
	// confirm email is confirmed and registration level
	if !business.KYB.EmailConfirmed || business.RegistrationLevel < 1 {
		return response.BadRequest(message.ErrBusinessEmailNotConfirmedYet)
	}

	// ensure entity address had not been previously submitted
	if business.KYB.BusinessInformation.EntityAddress != nil {
		return response.BadRequest(message.ErrEntityAddressAlreadySubmitted)
	}

	if !data.SameAsOfficeAddress && data.OperationalAddress == nil {
		return response.BadRequest(message.ErrOperationalAddressIsRequired)
	}

	kybData := business.KYB
	kybData.BusinessInformation.EntityAddress = &models.KYBDecisionData{
		Status: string(constant.KYBDecisionSubmitted),
		History: []models.DecisionData{
			{
				Decision:    string(constant.KYBDecisionSubmitted),
				SubmittedAt: time.Now().UTC(),
				SubmittedBy: fmt.Sprintf("%s %s", user.FirstName, user.LastName),
			},
		},
	}
	kybData = startKyb(kybData)
	update := models.Business{
		CountryOfIncorporation: data.CountryOfOperation,
		FullBusinessAddress:    data.FullBusinessAddress,
		State:                  data.State,
		City:                   data.City,
		PostalCode:             data.PostalCode,
		KYB:                    kybData,
	}

	if business.Status != constant.BusinessStatusUndergoingKYB.ToString() {
		update.Status = constant.BusinessStatusUndergoingKYB.ToString()
	}

	opAddress := data.FullBusinessAddress
	if !data.SameAsOfficeAddress {
		opAddress = *data.OperationalAddress
	}

	update.OperationalAddress = &opAddress

	// submit company info proper
	if err = c.repo.UpdateBusinessByID(ctx, business.Id, &update); err != nil {
		return response.ServerError(err)
	}
	// add to audit log
	if err = c.logEntityAddressSubmitted(ctx, user, data, business.Id, source); err != nil {
		c.log.Debug(">>>>> ERROR ADDING ENTITY ADDRESS SUBMITTED ACTION TO AUDIT LOG: %v", err)
	}

	if err = c.slack.ReportEvent(c.getUserEventDetails(user, business, "submitted entity address"), c.Config.NexusEventChannelId); err != nil {
		c.log.Debug(">>>>> ERROR SENDING SLACK MESSAGE: %v", err)
	}

	return response.Success(constant.EntityAddressSuccessfullySubmitted, nil)
}

// ReSubmitEntityAddress used to re-submit a company's entity address
func (c *Core) ReSubmitEntityAddress(ctx context.Context, data *dtos.ResubmitEntityAddressDto, user *models.User, source *models.AuditSource) *response.Response {
	// get business
	business, err := c.repo.GetBusiness(ctx, helpers.Map{"id": user.BusinessId})
	if err != nil {
		return response.ServerError(err)
	}
	// confirm email is confirmed and registration level
	if !business.KYB.EmailConfirmed || business.RegistrationLevel < 1 {
		return response.BadRequest(message.ErrBusinessEmailNotConfirmedYet)
	}

	// ensure transaction profile has been previously submitted
	if business.KYB.BusinessInformation.EntityAddress == nil {
		return response.BadRequest(message.ErrEntityAddressNotSubmitted)
	}

	// ensure transaction profile has not been approved
	if business.KYB.BusinessInformation.EntityAddress.Status == constant.KYBDecisionApproved.ToString() {
		return response.BadRequest(message.ErrEntityAddressAlreadyApproved)
	}

	if !data.SameAsOfficeAddress && data.OperationalAddress == nil {
		return response.BadRequest(message.ErrOperationalAddressIsRequired)
	}

	update := models.Business{}

	if data.CountryOfOperation != nil {
		update.CountryOfOperation = *data.CountryOfOperation
	}

	if data.FullBusinessAddress != nil {
		update.OperationalAddress = data.FullBusinessAddress
		update.FullBusinessAddress = *data.FullBusinessAddress
	}

	if data.State != nil {
		update.State = *data.State
	}

	if data.City != nil {
		update.City = *data.City
	}

	if data.PostalCode != nil {
		update.PostalCode = *data.PostalCode
	}

	if !data.SameAsOfficeAddress {
		update.OperationalAddress = data.OperationalAddress

	}

	kybData := business.KYB
	entityAddress := kybData.BusinessInformation.EntityAddress
	entityAddress.Status = string(constant.KYBDecisionReSubmitted)
	decision := models.DecisionData{
		Decision:    string(constant.KYBDecisionReSubmitted),
		SubmittedAt: time.Now().UTC(),
		SubmittedBy: fmt.Sprintf("%s %s", user.FirstName, user.LastName),
	}
	entityAddress.History = append(entityAddress.History, decision)
	kybData.BusinessInformation.EntityAddress = entityAddress
	update.KYB = kybData

	// submit company info proper
	if err = c.repo.UpdateBusinessByID(ctx, business.Id, &update); err != nil {
		return response.ServerError(err)
	}

	// add to audit log
	if err = c.logEntityAddressReSubmitted(ctx, user, data, business.Id, source); err != nil {
		c.log.Debug(">>>>> ERROR ADDING ENTITY ADDRESS RE-SUBMITTED ACTION TO AUDIT LOG: %v", err)
	}

	if err = c.slack.ReportEvent(c.getUserEventDetails(user, business, "re submitted entity address"), c.Config.NexusEventChannelId); err != nil {
		c.log.Debug(">>>>> ERROR SENDING SLACK MESSAGE: %v", err)
	}
	return response.Success(constant.EntityAddressSuccessfullyReSubmitted, nil)
}

// SubmitContactPerson used to submit a company's contact person
func (c *Core) SubmitContactPerson(ctx context.Context, data *dtos.ContactPersonInformationDto, user *models.User, source *models.AuditSource) *response.Response {
	// get business
	business, err := c.repo.GetBusiness(ctx, helpers.Map{"id": user.BusinessId})
	if err != nil {
		return response.ServerError(err)
	}
	// confirm email is confirmed and registration level
	if !business.KYB.EmailConfirmed || business.RegistrationLevel < 1 {
		return response.BadRequest(message.ErrBusinessEmailNotConfirmedYet)
	}

	// ensure contact person had not been previously submitted
	if business.KYB.BusinessInformation.ContactPersonInformation != nil {
		return response.BadRequest(message.ErrContactPersonAlreadySubmitted)
	}

	kybData := business.KYB
	kybData.BusinessInformation.ContactPersonInformation = &models.KYBDecisionData{
		Status: string(constant.KYBDecisionSubmitted),
		History: []models.DecisionData{
			{
				Decision:    string(constant.KYBDecisionSubmitted),
				SubmittedAt: time.Now().UTC(),
				SubmittedBy: fmt.Sprintf("%s %s", user.FirstName, user.LastName),
			},
		},
	}
	kybData = startKyb(kybData)
	dob := helpers.StringToDate(data.DateOfBirth, constant.TimeLayout1)
	update := models.Business{
		ContactPersonFirstName:                data.FirstName,
		ContactPersonLastName:                 data.LastName,
		ContactPersonEmail:                    data.Email,
		ContactPersonPhoneNumber:              data.PhoneNumber,
		ContactPersonGender:                   data.Gender.String(),
		ContactPersonDateOfBirth:              &dob,
		ContactPersonGovernmentIssuedIdType:   data.IdentityType.ToString(),
		ContactPersonGovernmentIssuedIdNumber: data.IdNumber,
		KYB:                                   kybData,
	}

	if business.Status != constant.BusinessStatusUndergoingKYB.ToString() {
		update.Status = constant.BusinessStatusUndergoingKYB.ToString()
	}
	// submit contact person info
	if err = c.repo.UpdateBusinessByID(ctx, business.Id, &update); err != nil {
		return response.ServerError(err)
	}
	// add to audit log
	if err = c.logContactPersonSubmitted(ctx, user, data, business.Id, source); err != nil {
		c.log.Debug(">>>>> ERROR ADDING CONTACT PERSON SUBMITTED ACTION TO AUDIT LOG: %v", err)
	}
	// send to slack
	if err = c.slack.ReportEvent(c.getUserEventDetails(user, business, "submitted contact person information"), c.Config.NexusEventChannelId); err != nil {
		c.log.Debug(">>>>> ERROR SENDING SLACK MESSAGE: %v", err)
	}
	return response.Success(constant.EntityAddressSuccessfullySubmitted, nil)
}

// ReSubmitEntityAddress used to re-submit a company's entity address
func (c *Core) ReSubmitContactInformation(ctx context.Context, data *dtos.ResubmitContactPersonInformationDto, user *models.User, source *models.AuditSource) *response.Response {
	// get business
	business, err := c.repo.GetBusiness(ctx, helpers.Map{"id": user.BusinessId})
	if err != nil {
		return response.ServerError(err)
	}
	// confirm email is confirmed and registration level
	if !business.KYB.EmailConfirmed || business.RegistrationLevel < 1 {
		return response.BadRequest(message.ErrBusinessEmailNotConfirmedYet)
	}

	// ensure transaction profile has been previously submitted
	if business.KYB.BusinessInformation.ContactPersonInformation == nil {
		return response.BadRequest(message.ErrEntityContactPersonInfoNotSubmitted)
	}

	// ensure transaction profile has not been approved
	if business.KYB.BusinessInformation.ContactPersonInformation.Status == constant.KYBDecisionApproved.ToString() {
		return response.BadRequest(message.ErrContactPersonInfoAlreadyApproved)
	}

	update := models.Business{}

	if data.FirstName != nil {
		update.ContactPersonFirstName = *data.FirstName
	}

	if data.LastName != nil {
		update.ContactPersonLastName = *data.LastName
	}

	if data.Email != nil {
		update.ContactPersonEmail = *data.Email
	}

	if data.PhoneNumber != nil {
		update.ContactPersonPhoneNumber = *data.PhoneNumber
	}

	if data.Gender != nil {
		update.ContactPersonGender = data.Gender.String()
	}

	if data.DateOfBirth != nil {
		dob := helpers.StringToDate(*data.DateOfBirth, constant.TimeLayout1)
		update.ContactPersonDateOfBirth = &dob

	}

	if data.IdentityType != nil {
		update.ContactPersonGovernmentIssuedIdType = data.IdentityType.ToString()
	}

	if data.IdNumber != nil {
		update.ContactPersonGovernmentIssuedIdNumber = *data.IdNumber
	}

	kybData := business.KYB
	contactInfo := kybData.BusinessInformation.ContactPersonInformation
	contactInfo.Status = string(constant.KYBDecisionReSubmitted)
	decision := models.DecisionData{
		Decision:    string(constant.KYBDecisionReSubmitted),
		SubmittedAt: time.Now().UTC(),
		SubmittedBy: fmt.Sprintf("%s %s", user.FirstName, user.LastName),
	}
	contactInfo.History = append(contactInfo.History, decision)
	kybData.BusinessInformation.ContactPersonInformation = contactInfo
	update.KYB = kybData

	// submit company info proper
	if err = c.repo.UpdateBusinessByID(ctx, business.Id, &update); err != nil {
		return response.ServerError(err)
	}

	// add to audit log
	if err = c.logContactPersonReSubmitted(ctx, user, data, business.Id, source); err != nil {
		c.log.Debug(">>>>> ERROR ADDING CONTACT INFORMATION RE-SUBMITTED ACTION TO AUDIT LOG: %v", err)
	}
	// send to slack
	if err = c.slack.ReportEvent(c.getUserEventDetails(user, business, "re submitted contact person information"), c.Config.NexusEventChannelId); err != nil {
		c.log.Debug(">>>>> ERROR SENDING SLACK MESSAGE: %v", err)
	}
	return response.Success(constant.ContactPersonSuccessfullyReSubmitted, nil)
}
