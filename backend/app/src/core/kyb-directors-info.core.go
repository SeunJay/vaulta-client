package core

import (
	"context"
	"encoding/json"
	"fmt"
	"time"

	"github.com/Vaulta-Inc/go-internals/common/constants"
	"github.com/Vaulta-Inc/go-internals/common/helpers"
	"github.com/Vaulta-Inc/go-internals/models"
	"github.com/Vaulta-Inc/go-internals/response"
	"github.com/google/uuid"

	"backend.app/src/common/constant"
	"backend.app/src/common/message"
	"backend.app/src/dtos"
	"backend.app/src/services/upload"
)

// SubmitDirectorInfo method used to submit director's information
func (c *Core) SubmitDirectorInfo(ctx context.Context, data *dtos.AddDirectorDto, user *models.User, source *models.AuditSource) *response.Response {
	// get business
	business, err := c.repo.GetBusiness(ctx, helpers.Map{"id": user.BusinessId})
	if err != nil {
		return response.ServerError(err)
	}

	if business.KYB.DirectorsInformation.SignedOff {
		return response.BadRequest(message.ErrDirectorsInfoAlreadySignedOff)
	}

	// ensure shares is less than or equal to 100 %
	numOfShares, err := c.repo.TotalDirector(ctx, business.Id, "shares_held")
	if err != nil {
		return response.ServerError(err)
	}

	if numOfShares+data.Shares > float64(100) {
		return response.BadRequest(message.ErrTotalSharesCannotBeMoreThan100)
	}
	existingDirectors, err := c.repo.GetMultipleDirectors(ctx, helpers.Map{"business_id": business.Id})
	if err != nil && err != message.ErrDirectorNotFound {
		return response.ServerError(err)
	}

	// ensure unique values
	for _, director := range existingDirectors {
		if director.Email == data.Email {
			return response.BadRequest(message.ErrDirectorWithEmailExistsForBusiness)
		}
		if director.PhoneNumber == data.PhoneNumber {
			return response.BadRequest(message.ErrDirectorWithPhoneExistsForBusiness)
		}
		if director.ValidIdNumber == data.ValidIdNumber {
			return response.BadRequest(message.ErrDirectorWithValidIdExistsForBusiness)
		}
		if data.Bvn != nil && director.Bvn != nil && *data.Bvn == *director.Bvn {
			return response.BadRequest(message.ErrDirectorWithBvnExistsForBusiness)
		}
	}

	attachmentKinds := []upload.AttachmentKind{upload.AttachmentKindImagePNG, upload.AttachmentKindImageJPEG, upload.AttachmentKindImageJPG, upload.AttachmentKindPDF}
	fullName := helpers.GetFullName(data.FirstName, data.LastName, data.MiddleName)
	// upload valid id file
	validGovtIdUrl := fmt.Sprintf("businesses/%s/%s-%s-%s", business.Slug, helpers.ToSlug(fullName), string(constants.DocumentKindValidGovernmentId), uuid.New().String())
	validGovtId, err := c.uploadDocument(int64(constants.MaxFileSize), validGovtIdUrl, data.ValidIdCardFile, attachmentKinds)
	if err != nil {
		return response.ServerError(err)
	}

	// upload proof of address
	proofOfAddUrl := fmt.Sprintf("businesses/%s/%s-%s-%s", business.Slug, helpers.ToSlug(fullName), string(constants.DocumentKindProofOfAddress), uuid.New().String())
	proofOfAddress, err := c.uploadDocument(int64(constants.MaxFileSize), proofOfAddUrl, data.ProofOfAddressFile, attachmentKinds)
	if err != nil {
		return response.ServerError(err)
	}

	dob := helpers.StringToDate(data.DateOfBirth, constants.TimeLayout1)
	newDirector := models.Director{
		BusinessId:         business.Id,
		Title:              data.Title.ToString(),
		FirstName:          data.FirstName,
		LastName:           data.LastName,
		MiddleName:         data.MiddleName,
		PhoneNumber:        data.PhoneNumber,
		Gender:             string(data.Gender),
		Email:              data.Email,
		DateOfBirth:        dob,
		ValidIdType:        data.ValidIdType.ToString(),
		ValidIdNumber:      data.ValidIdNumber,
		CountryOfResidence: data.CountryOfResidence,
		Citizenship:        data.Citizenship,
		SharesHeld:         data.Shares,
		Bvn:                data.Bvn,
		Status:             constants.DirectorStatusInReview.String(),
		Address:            data.Address,
		State:              data.State,
		City:               data.City,
		PostalCode:         data.PostalCode,
		ValidIdCardUrl:     validGovtId.Url,
		ProofOfAddressUrl:  proofOfAddress.Url,
		Pep:                data.Pep,
		IsUbo:              data.IsUbo,
		DirectorDecisionHistory: models.DecisionHistory{
			Status: string(constants.KYBDecisionSubmitted),
			History: []models.DecisionData{
				{
					Decision:    string(constants.KYBDecisionSubmitted),
					SubmittedAt: time.Now().UTC(),
					SubmittedBy: fmt.Sprintf("%s %s", user.FirstName, user.LastName),
				},
			},
		},
	}

	// create director
	director, err := c.repo.CreateDirector(ctx, &newDirector)
	if err != nil {
		return response.ServerError(err)
	}
	var update models.Business
	kybData := business.KYB
	directorInfo := kybData.DirectorsInformation
	if directorInfo.DirectorsInformation == nil {
		directorInfo.DirectorsInformation = &models.KYBDecisionData{}
	}

	kybData.DirectorsInformation = directorInfo

	directorInformation := directorInfo.DirectorsInformation
	directorInformation.Status = string(constants.KYBDecisionSubmitted)
	decision := models.DecisionData{
		Decision:    string(constants.KYBDecisionSubmitted),
		SubmittedAt: time.Now().UTC(),
		SubmittedBy: fmt.Sprintf("%s submitted by %s %s", fullName, user.FirstName, user.LastName),
	}

	directorInformation.History = append(directorInformation.History, decision)
	kybData.DirectorsInformation.DirectorsInformation = directorInformation
	kybData = startKyb(kybData)
	update.KYB = kybData

	if business.Status != constants.BusinessStatusUndergoingKYB.ToString() {
		update.Status = constants.BusinessStatusUndergoingKYB.ToString()
	}

	// update business KYB
	if err = c.repo.UpdateBusinessByID(ctx, business.Id, &update); err != nil {
		return response.ServerError(err)
	}

	// add to audit log
	if err = c.logDirectorSubmitted(ctx, user, data, business.Id, source); err != nil {
		c.log.Debug(">>>>> ERROR ADDING DIRECTOR INFO SUBMITTED ACTION TO AUDIT LOG: %v", err)
	}
	// send to slack
	if err = c.slack.ReportEvent(c.getUserEventDetails(user, business, fmt.Sprintf("submitted director information of %s (%s)", fullName, director.Email)), c.Config.NexusEventChannelId); err != nil {
		c.log.Debug(">>>>> ERROR SENDING SLACK MESSAGE: %v", err)
	}

	return response.Success(constants.DirectorInformationSuccessfullySubmitted, director)
}

// ResubmitDirectorInfo resubmit a director's info
func (c *Core) ResubmitDirectorInfo(ctx context.Context, directorId uuid.UUID, data *dtos.ReSubmitDirectorDto, user *models.User, source *models.AuditSource) *response.Response {
	// get business
	director, err := c.repo.GetDirector(ctx, helpers.Map{"id": directorId, "business_id": user.BusinessId})
	if err != nil {
		return response.ServerError(err)
	}

	if director.Status == constants.DirectorStatusApproved.String() {
		return response.BadRequest(message.ErrDirectorAlreadyApproved)
	}

	// disallow update during bvn number verification
	if director.BvnVerificationStatus != nil && *director.BvnVerificationStatus == string(constants.KYBDecisionVerificationSubmitted) {
		return response.BadRequest(message.ErrVerificationAlreadyInProgress)
	}

	// get business
	business, err := c.repo.GetBusiness(ctx, helpers.Map{"id": director.BusinessId})
	if err != nil {
		return response.ServerError(err)
	}

	if business.KYB.DirectorsInformation.SignedOff {
		return response.BadRequest(message.ErrDirectorsInfoAlreadySignedOff)
	}

	// ensure unique values
	existingDirectors, err := c.repo.GetMultipleDirectors(ctx, helpers.Map{"business_id": business.Id})
	if err != nil && err != message.ErrDirectorNotFound {
		return response.ServerError(err)
	}

	for _, director := range existingDirectors {
		if data.Email != nil && director.Email == *data.Email {
			return response.BadRequest(message.ErrDirectorWithEmailExistsForBusiness)
		}
		if data.PhoneNumber != nil && director.PhoneNumber == *data.PhoneNumber {
			return response.BadRequest(message.ErrDirectorWithPhoneExistsForBusiness)
		}
		if data.ValidIdNumber != nil && director.ValidIdNumber == *data.ValidIdNumber {
			return response.BadRequest(message.ErrDirectorWithValidIdExistsForBusiness)
		}
		if data.Bvn != nil && director.Bvn != nil && *data.Bvn == *director.Bvn {
			return response.BadRequest(message.ErrDirectorWithBvnExistsForBusiness)
		}
	}

	var directorUpdate models.Director
	bvnVerified := director.Bvn != nil && director.BvnVerificationStatus != nil && *director.BvnVerificationStatus == string(constants.KYBDecisionApproved)
	if data.Title != nil && !bvnVerified {
		directorUpdate.Title = data.Title.ToString()
	}
	firstName := director.FirstName
	if data.FirstName != nil && !bvnVerified {
		firstName = *data.FirstName
		directorUpdate.FirstName = firstName
	}

	lastName := director.LastName
	if data.LastName != nil && !bvnVerified {
		lastName = *data.LastName
		directorUpdate.LastName = lastName
	}

	middleName := director.MiddleName
	if data.MiddleName != nil && !bvnVerified {
		middleName = data.MiddleName
		directorUpdate.MiddleName = middleName
	}

	if data.IsUbo != nil && !bvnVerified {
		directorUpdate.IsUbo = *data.IsUbo
	}

	if data.PhoneNumber != nil && !bvnVerified {
		directorUpdate.PhoneNumber = *data.PhoneNumber
	}

	if data.Gender != nil && !bvnVerified {
		directorUpdate.Gender = data.Gender.String()
	}

	if data.DateOfBirth != nil && !bvnVerified {
		dob := helpers.StringToDate(*data.DateOfBirth, constants.TimeLayout1)
		directorUpdate.DateOfBirth = dob
	}

	if data.ValidIdType != nil {
		directorUpdate.ValidIdType = data.ValidIdType.ToString()
	}

	if data.Email != nil && !bvnVerified {
		directorUpdate.Email = *data.Email
	}

	if data.City != nil && !bvnVerified {
		directorUpdate.City = *data.City
	}

	if data.ValidIdNumber != nil {
		directorUpdate.ValidIdNumber = *data.ValidIdNumber
	}

	if data.CountryOfResidence != nil && !bvnVerified {
		directorUpdate.CountryOfResidence = *data.CountryOfResidence
	}

	if data.Citizenship != nil && !bvnVerified {
		directorUpdate.Citizenship = *data.Citizenship
	}

	if data.State != nil && !bvnVerified {
		directorUpdate.State = *data.State
	}

	if data.Address != nil && !bvnVerified {
		directorUpdate.Address = *data.Address
	}

	if data.SharesHeld != nil && !bvnVerified {
		// ensure shares is less than or equal to 100 %
		numOfShares, err := c.repo.TotalDirector(ctx, business.Id, "shares_held")
		if err != nil {
			return response.ServerError(err)
		}

		if (numOfShares-director.SharesHeld)+*data.SharesHeld > float64(100) {
			return response.BadRequest(message.ErrTotalSharesCannotBeMoreThan100)
		}

		directorUpdate.SharesHeld = *data.SharesHeld
	}

	if data.Bvn != nil && !bvnVerified {
		directorUpdate.Bvn = data.Bvn
	}

	if data.PostalCode != nil && !bvnVerified {
		directorUpdate.PostalCode = *data.PostalCode
	}
	fullName := helpers.GetFullName(firstName, lastName, middleName)
	attachmentKinds := []upload.AttachmentKind{upload.AttachmentKindImagePNG, upload.AttachmentKindImageJPEG, upload.AttachmentKindImageJPG, upload.AttachmentKindPDF}
	if data.ValidIdCardFile != nil {
		// upload valid id file
		validGovtIdUrl := fmt.Sprintf("businesses/%s/%s-%s-%s", business.Slug, helpers.ToSlug(fullName), string(constants.DocumentKindValidGovernmentId), uuid.New().String())
		validGovtId, err := c.uploadDocument(int64(constants.MaxFileSize), validGovtIdUrl, data.ValidIdCardFile, attachmentKinds)
		if err != nil {
			return response.ServerError(err)
		}
		directorUpdate.ValidIdCardUrl = validGovtId.Url
	}

	if data.ProofOfAddressFile != nil {
		// upload proof of address
		proofOfAddUrl := fmt.Sprintf("businesses/%s/%s-%s-%s", business.Slug, helpers.ToSlug(fullName), string(constants.DocumentKindProofOfAddress), uuid.New().String())
		proofOfAddress, err := c.uploadDocument(int64(constants.MaxFileSize), proofOfAddUrl, data.ProofOfAddressFile, attachmentKinds)
		if err != nil {
			return response.ServerError(err)
		}
		directorUpdate.ProofOfAddressUrl = proofOfAddress.Url
	}

	if data.Pep != nil && !bvnVerified {
		directorUpdate.Pep = *data.Pep
	}

	directorHistory := director.DirectorDecisionHistory
	directorHistory.Status = string(constants.KYBDecisionReSubmitted)
	decision := models.DecisionData{
		Decision:    string(constants.KYBDecisionReSubmitted),
		SubmittedAt: time.Now().UTC(),
		SubmittedBy: fmt.Sprintf("%s %s", user.FirstName, user.LastName),
	}
	directorHistory.History = append(directorHistory.History, decision)
	directorUpdate.DirectorDecisionHistory = directorHistory

	// update director data
	if err = c.repo.UpdateDirectorByID(ctx, directorId, &directorUpdate); err != nil {
		return response.ServerError(err)
	}

	// update business
	var businessUpdate models.Business
	kybData := business.KYB
	directorInfo := kybData.DirectorsInformation

	kybData.DirectorsInformation = directorInfo
	directorInformation := directorInfo.DirectorsInformation
	directorInformation.Status = string(constants.KYBDecisionSubmitted)
	decision = models.DecisionData{
		Decision:    string(constants.KYBDecisionSubmitted),
		SubmittedAt: time.Now().UTC(),
		SubmittedBy: fmt.Sprintf("%s submitted by %s %s", fullName, user.FirstName, user.LastName),
	}

	directorInformation.History = append(directorInformation.History, decision)
	kybData.DirectorsInformation.DirectorsInformation = directorInformation
	businessUpdate.KYB = kybData

	// update business KYB
	if err = c.repo.UpdateBusinessByID(ctx, business.Id, &businessUpdate); err != nil {
		return response.ServerError(err)
	}

	// add to audit log
	if err = c.logDirectorReSubmitted(ctx, user, data, business.Id, source); err != nil {
		c.log.Debug(">>>>> ERROR ADDING DIRECTOR INFO RE-SUBMITTED ACTION TO AUDIT LOG: %v", err)
	}

	// send to slack
	if err = c.slack.ReportEvent(c.getUserEventDetails(user, business, fmt.Sprintf("re submitted director information of %s (%s)", fullName, director.Email)), c.Config.NexusEventChannelId); err != nil {
		c.log.Debug(">>>>> ERROR SENDING SLACK MESSAGE: %v", err)
	}

	return response.Success(constants.DirectorInformationSuccessfullySubmitted, director)
}

// DeleteDirectorInfo deletes an existing director for a business
func (c *Core) DeleteDirectorInfo(ctx context.Context, directorId uuid.UUID, user *models.User, source *models.AuditSource) *response.Response {
	// get director
	director, err := c.repo.GetDirector(ctx, helpers.Map{"id": directorId, "business_id": user.BusinessId})
	if err != nil {
		return response.ServerError(err)
	}
	if err := c.repo.DeleteDirector(ctx, &models.Director{Id: directorId, BusinessId: user.BusinessId}); err != nil {
		return response.ServerError(err)
	}
	// get business
	business, err := c.repo.GetBusiness(ctx, helpers.Map{"id": user.BusinessId})
	if err != nil {
		return response.ServerError(err)
	}

	// add to audit log
	if err := c.logDirectorDeleted(ctx, user, directorId, source); err != nil {
		c.log.Debug(">>>>> ERROR ADDING DIRECTOR INFO DELETED ACTION TO AUDIT LOG: %v", err)
	}

	// send to slack
	if err = c.slack.ReportEvent(c.getUserEventDetails(user, business, fmt.Sprintf("deleted director information of %s (%s)", helpers.GetFullName(director.FirstName, director.LastName, director.MiddleName), director.Email)), c.Config.NexusEventChannelId); err != nil {
		c.log.Debug(">>>>> ERROR SENDING SLACK MESSAGE: %v", err)
	}

	return response.Success(constant.Success, nil)
}

// GetAllDirectors get all directors
func (c *Core) GetAllDirectors(ctx context.Context, user *models.User, query *models.APIPagingDto) *response.Response {
	result, err := c.repo.GetAllDirectors(ctx, user.BusinessId, query)
	if err != nil {
		return response.ServerError(err)
	}

	return response.Success(constants.DirectorsFetchedSuccessfully, result)
}

// GetSingleDirector get single director
func (c *Core) GetSingleDirector(ctx context.Context, user *models.User, directorId uuid.UUID) *response.Response {
	result, err := c.repo.GetDirector(ctx, helpers.Map{"id": directorId, "business_id": user.BusinessId})
	if err != nil {
		return response.ServerError(err)
	}

	return response.Success(constants.DirectorFetchedSuccessfully, result)
}

// SubmitEntityWithShares submit entity
func (c *Core) SubmitEntityWithShares(ctx context.Context, data *models.CreateEntityWithSharesDto, user *models.User, source *models.AuditSource) *response.Response {
	// ensure shares held is grater than 25%
	if data.SharesHeld < float64(25) {
		return response.BadRequest(message.ErrEntityShareMustBeGreaterThan25)
	}

	// ensure total shares held by directors and other entities is within 100%
	allDirectorsShares, err := c.repo.TotalDirector(ctx, user.BusinessId, "shares_held")
	if err != nil {
		return response.ServerError(err)
	}

	// ensure total shares held by directors and other entities is within 100%
	allEntitiesShares, err := c.repo.TotalEntityWithShares(ctx, "shares_held", user.BusinessId)
	if err != nil {
		return response.ServerError(err)
	}
	held := allDirectorsShares + allEntitiesShares + data.SharesHeld
	c.log.Debug("%v - %v - %v", allDirectorsShares, allEntitiesShares, held)
	if held > float64(100) {
		return response.BadRequest(message.ErrTotalSharesCannotBeMoreThan100)
	}

	// get business
	business, err := c.repo.GetBusiness(ctx, helpers.Map{"id": user.BusinessId})
	if err != nil {
		return response.ServerError(err)
	}

	if business.KYB.DirectorsInformation.SignedOff {
		return response.BadRequest(message.ErrDirectorsInfoAlreadySignedOff)
	}

	attachmentKinds := []upload.AttachmentKind{upload.AttachmentKindImagePNG, upload.AttachmentKindImageJPEG, upload.AttachmentKindImageJPG, upload.AttachmentKindPDF}
	// upload inc file certificate
	incCertificateUrl := fmt.Sprintf("businesses/%s/%s-%s-%s", business.Slug, helpers.ToSlug(data.Name), string(constants.DocumentKindIncorporationFileCertificate), uuid.New().String())
	incCertificate, err := c.uploadDocument(int64(constants.MaxFileSize), incCertificateUrl, data.IncorporationCertificate, attachmentKinds)
	if err != nil {
		return response.ServerError(err)
	}

	// upload proof of address
	shareHoldingUrl := fmt.Sprintf("businesses/%s/%s-%s-%s", business.Slug, helpers.ToSlug(data.Name), string(constants.DocumentKindShareHoldingDetails), uuid.New().String())
	shareHolding, err := c.uploadDocument(int64(constants.MaxFileSize), shareHoldingUrl, data.ShareholdingDetails, attachmentKinds)
	if err != nil {
		return response.ServerError(err)
	}
	incDate := helpers.StringToDate(data.IncorporationDate, constants.TimeLayout1)
	newEntity := &models.EntityWithShares{
		Name:                        data.Name,
		BusinessId:                  user.BusinessId,
		IncorporationNumber:         data.IncorporationNumber,
		SharesHeld:                  data.SharesHeld,
		CountryOfIncorporation:      data.CountryOfIncorporation,
		IncorporationDate:           incDate,
		CountryOfOperation:          data.CountryOfOperation,
		Status:                      constants.DirectorStatusInReview.String(),
		Address:                     data.Address,
		State:                       data.State,
		PostalCode:                  data.PostalCode,
		IncorporationCertificateUrl: incCertificate.Url,
		ShareholdingDetailsUrl:      shareHolding.Url,
		Pep:                         data.Pep,
		EntityDecisionHistory: models.DecisionHistory{
			Status: string(constants.KYBDecisionSubmitted),
			History: []models.DecisionData{
				{
					Decision:    string(constants.KYBDecisionSubmitted),
					SubmittedAt: time.Now().UTC(),
					SubmittedBy: fmt.Sprintf("%s %s", user.FirstName, user.LastName),
				},
			},
		},
	}

	// create entity
	entity, err := c.repo.CreateEntityWithShares(ctx, newEntity)
	if err != nil {
		return response.ServerError(err)
	}

	// update business
	var update models.Business
	kybData := business.KYB
	entityWithShares := kybData.DirectorsInformation.EntitiesWithShares
	if entityWithShares == nil {
		entityWithShares = &models.KYBDecisionData{}
	}
	entityWithShares.Status = string(constants.KYBDecisionSubmitted)
	decision := models.DecisionData{
		Decision:    string(constants.KYBDecisionSubmitted),
		SubmittedAt: time.Now().UTC(),
		SubmittedBy: fmt.Sprintf("%s submitted by %s %s", data.Name, user.FirstName, user.LastName),
	}
	entityWithShares.History = append(entityWithShares.History, decision)
	kybData.DirectorsInformation.EntitiesWithShares = entityWithShares
	kybData = startKyb(kybData)
	update.KYB = kybData

	// update business KYB
	if err = c.repo.UpdateBusinessByID(ctx, user.BusinessId, &update); err != nil {
		return response.ServerError(err)
	}
	// add to audit log
	if err = c.logEntityWithSharesSubmitted(ctx, user, data, business.Id, source); err != nil {
		c.log.Debug(">>>>> ERROR ADDING ENTITY WITH SHARES INFO SUBMITTED ACTION TO AUDIT LOG: %v", err)
	}

	// send to slack
	if err = c.slack.ReportEvent(c.getUserEventDetails(user, business, fmt.Sprintf("submitted entity with 25 percent shares information of %s", entity.Name)), c.Config.NexusEventChannelId); err != nil {
		c.log.Debug(">>>>> ERROR SENDING SLACK MESSAGE: %v", err)
	}
	return response.Success(constants.EntityWithSharesSuccessfullySubmitted, entity)
}

// ResubmitEntityWithShares resubmit a director's info
func (c *Core) ResubmitEntityWithShares(ctx context.Context, entityId uuid.UUID, data *models.ReSubmitEntityWithSharesDto, user *models.User, source *models.AuditSource) *response.Response {
	// get entity
	entity, err := c.repo.GetEntityWithShares(ctx, helpers.Map{"id": entityId, "business_id": user.BusinessId})
	if err != nil {
		return response.ServerError(err)
	}

	if entity.Status == constants.DirectorStatusApproved.String() {
		return response.BadRequest(message.ErrEntityAlreadyApproved)
	}

	if entity.IncorporationNumberVerificationStatus == string(constants.KYBDecisionVerificationSubmitted) {
		return response.BadRequest(message.ErrVerificationAlreadyInProgress)
	}

	incNumberApproved := entity.IncorporationNumberVerificationStatus == string(constants.KYBDecisionApproved)

	// get business
	business, err := c.repo.GetBusiness(ctx, helpers.Map{"id": entity.BusinessId})
	if err != nil {
		return response.ServerError(err)
	}

	if business.KYB.DirectorsInformation.SignedOff {
		return response.BadRequest(message.ErrDirectorsInfoAlreadySignedOff)
	}

	var entityUpdate models.EntityWithShares

	fullName := entity.Name
	if data.Name != nil {
		fullName = *data.Name
		entityUpdate.Name = fullName

	}

	if data.IncorporationNumber != nil && !incNumberApproved {
		entityUpdate.IncorporationNumber = *data.IncorporationNumber
	}
	if data.IncorporationDate != nil && !incNumberApproved {
		incDate := helpers.StringToDate(*data.IncorporationDate, constants.TimeLayout1)
		entityUpdate.IncorporationDate = incDate
	}
	if data.SharesHeld != nil && !incNumberApproved {
		if *data.SharesHeld < float64(25) {
			return response.BadRequest(message.ErrEntityShareMustBeGreaterThan25)
		}

		// ensure shares is less than or equal to 100 %
		directorShares, err := c.repo.TotalDirector(ctx, business.Id, "shares_held")
		if err != nil {
			return response.ServerError(err)
		}

		allEntitiesShares, err := c.repo.TotalEntityWithShares(ctx, "shares_held", business.Id)
		if err != nil {
			return response.ServerError(err)
		}
		totalHeld := (directorShares + allEntitiesShares) - entity.SharesHeld
		if totalHeld+*data.SharesHeld > float64(100) {
			return response.BadRequest(message.ErrTotalSharesCannotBeMoreThan100)
		}

		entityUpdate.SharesHeld = *data.SharesHeld
	}

	if data.CountryOfIncorporation != nil && !incNumberApproved {
		entityUpdate.CountryOfIncorporation = *data.CountryOfIncorporation
	}

	if data.State != nil && !incNumberApproved {
		entityUpdate.State = *data.State
	}
	if data.CountryOfOperation != nil && !incNumberApproved {
		entityUpdate.CountryOfOperation = *data.CountryOfOperation
	}
	if data.Address != nil && !incNumberApproved {
		entityUpdate.Address = *data.Address
	}

	if data.PostalCode != nil && !incNumberApproved {
		entityUpdate.PostalCode = *data.PostalCode
	}

	attachmentKinds := []upload.AttachmentKind{upload.AttachmentKindImagePNG, upload.AttachmentKindImageJPEG, upload.AttachmentKindImageJPG, upload.AttachmentKindPDF}
	if data.IncorporationCertificate != nil {
		// upload valid id file
		incCertificateUrl := fmt.Sprintf("businesses/%s/%s-%s-%s", business.Slug, helpers.ToSlug(fullName), string(constants.DocumentKindIncorporationFileCertificate), uuid.New().String())
		incCertificate, err := c.uploadDocument(int64(constants.MaxFileSize), incCertificateUrl, data.IncorporationCertificate, attachmentKinds)
		if err != nil {
			return response.ServerError(err)
		}
		entityUpdate.IncorporationCertificateUrl = incCertificate.Url
	}

	if data.ShareholdingDetails != nil {
		// upload proof of address
		shareHoldingUrl := fmt.Sprintf("businesses/%s/%s-%s-%s", business.Slug, helpers.ToSlug(fullName), string(constants.DocumentKindShareHoldingDetails), uuid.New().String())
		shareHolding, err := c.uploadDocument(int64(constants.MaxFileSize), shareHoldingUrl, data.ShareholdingDetails, attachmentKinds)
		if err != nil {
			return response.ServerError(err)
		}

		entityUpdate.ShareholdingDetailsUrl = shareHolding.Url
	}

	if data.Pep != nil && !incNumberApproved {
		entityUpdate.Pep = *data.Pep
	}

	entityHistory := entity.EntityDecisionHistory
	entityHistory.Status = string(constants.KYBDecisionReSubmitted)
	decision := models.DecisionData{
		Decision:    string(constants.KYBDecisionReSubmitted),
		SubmittedAt: time.Now().UTC(),
		SubmittedBy: fmt.Sprintf("%s %s", user.FirstName, user.LastName),
	}
	entityHistory.History = append(entityHistory.History, decision)
	entityUpdate.EntityDecisionHistory = entityHistory

	// update director data
	if err = c.repo.UpdateEntityWithSharesByID(ctx, entity.Id, &entityUpdate); err != nil {
		return response.ServerError(err)
	}

	// update business
	var businessUpdate models.Business
	kybData := business.KYB
	directorInfo := kybData.DirectorsInformation

	kybData.DirectorsInformation = directorInfo
	entityInfo := directorInfo.EntitiesWithShares
	entityInfo.Status = string(constants.KYBDecisionSubmitted)
	decision = models.DecisionData{
		Decision:    string(constants.KYBDecisionSubmitted),
		SubmittedAt: time.Now().UTC(),
		SubmittedBy: fmt.Sprintf("%s submitted by %s %s", fullName, user.FirstName, user.LastName),
	}

	entityInfo.History = append(entityInfo.History, decision)
	kybData.DirectorsInformation.EntitiesWithShares = entityInfo
	businessUpdate.KYB = kybData

	// update business KYB
	if err = c.repo.UpdateBusinessByID(ctx, business.Id, &businessUpdate); err != nil {
		return response.ServerError(err)
	}

	// add to audit log
	if err = c.logEntityWithSharesReSubmitted(ctx, user, data, business.Id, source); err != nil {
		c.log.Debug(">>>>> ERROR ADDING ENTITY INFO RE-SUBMITTED ACTION TO AUDIT LOG: %v", err)
	}
	// send to slack
	if err = c.slack.ReportEvent(c.getUserEventDetails(user, business, fmt.Sprintf("re submitted entity with 25 percent shares information of %s", entity.Name)), c.Config.NexusEventChannelId); err != nil {
		c.log.Debug(">>>>> ERROR SENDING SLACK MESSAGE: %v", err)
	}
	return response.Success(constants.EntityWithSharesSuccessfullySubmitted, entity)
}

// DeleteEntityWithShares deletes an existing entity with shares for a business
func (c *Core) DeleteEntityWithShares(ctx context.Context, entityId uuid.UUID, user *models.User, source *models.AuditSource) *response.Response {
	entity, err := c.repo.GetEntityWithShares(ctx, helpers.Map{"id": entityId, "business_id": user.BusinessId})
	if err != nil {
		return response.ServerError(err)
	}
	if err := c.repo.DeleteEntityWithShares(ctx, &models.EntityWithShares{Id: entityId, BusinessId: user.BusinessId}); err != nil {
		return response.ServerError(err)
	}
	business, err := c.repo.GetBusiness(ctx, helpers.Map{"id": user.BusinessId})
	if err != nil {
		return response.ServerError(err)
	}
	// add to audit log
	if err := c.logEntityWithSharesDeleted(ctx, user, entityId, source); err != nil {
		c.log.Debug(">>>>> ERROR ADDING ENTITY WITH SHARES INFO DELETED ACTION TO AUDIT LOG: %v", err)
	}
	// send to slack
	if err = c.slack.ReportEvent(c.getUserEventDetails(user, business, fmt.Sprintf("deleted entity with 25 percent shares information of %s", entity.Name)), c.Config.NexusEventChannelId); err != nil {
		c.log.Debug(">>>>> ERROR SENDING SLACK MESSAGE: %v", err)
	}
	return response.Success(constant.Success, nil)
}

// GetAllEntities get all entities with more than 25% shares of a business
func (c *Core) GetAllEntities(ctx context.Context, user *models.User, query *models.APIPagingDto) *response.Response {
	result, err := c.repo.GetAllEntities(ctx, user.BusinessId, query)
	if err != nil {
		return response.ServerError(err)
	}
	return response.Success(constants.EntitiesFetchedSuccessfully, result)
}

// GetSingleEntity get single entity with more than 25% shares
func (c *Core) GetSingleEntity(ctx context.Context, entityId uuid.UUID, user *models.User) *response.Response {
	result, err := c.repo.GetEntityWithShares(ctx, helpers.Map{"id": entityId, "business_id": user.BusinessId})
	if err != nil {
		return response.ServerError(err)
	}

	return response.Success(constants.EntityFetchedSuccessfully, result)
}

// SendBiometricVerification send biometric verification email to a provided contact
func (c *Core) SendBiometricVerification(ctx context.Context, user *models.User, data *dtos.SendBiometricVerificationDto, source *models.AuditSource) *response.Response {
	// get business
	business, err := c.repo.GetBusiness(ctx, helpers.Map{"id": user.BusinessId})
	if err != nil {
		return response.ServerError(err)
	}

	if business.KYB.DirectorsInformation.BiometricVerification != nil {
		return response.BadRequest(message.BiometricsLinkAlreadySent)
	}

	// create biometrics user
	biometricsUser := &models.BiometricsUser{
		BusinessId: business.Id,
		Email:      data.Email,
		FirstName:  data.FirstName,
		LastName:   data.LastName,
		MiddleName: data.MiddleName,
		City:       data.City,
		Status:     constant.BiometricsUserStatusLinkSent.ToString(),
	}

	newBiometricUser, err := c.repo.CreateBiometricUser(ctx, biometricsUser)
	if err != nil {
		return response.ServerError(err)
	}
	fullName := helpers.GetFullName(data.FirstName, data.LastName, data.MiddleName)
	// send verification link
	if err = c.sendBiometricsVerificationUrlNotification(ctx, business.Id, newBiometricUser.Email, fullName, user); err != nil {
		c.log.Debug(">>>>> sendBiometricsVerificationUrlNotification err :%v", err)
	}

	// approve company info
	var update models.Business
	kybData := business.KYB
	biometricUserData := kybData.DirectorsInformation.BiometricVerification

	if biometricUserData == nil {
		biometricUserData = &models.KYBDecisionData{}
	}
	biometricUserData.Status = string(constant.KYBDecisionLinkSent)
	decision := models.DecisionData{
		Decision:    string(constant.KYBDecisionLinkSent),
		SubmittedAt: time.Now().UTC(),
		SubmittedBy: fmt.Sprintf("%s %s", user.FirstName, user.LastName),
	}
	biometricUserData.History = append(biometricUserData.History, decision)
	kybData.DirectorsInformation.BiometricVerification = biometricUserData
	kybData = startKyb(kybData)
	update.KYB = kybData

	// update business
	if err = c.repo.UpdateBusinessByID(ctx, business.Id, &update); err != nil {
		return response.ServerError(err)
	}

	// add to audit log
	c.logSendBiometricsVerification(ctx, user, data, biometricsUser.Id, source)

	// send slack event message
	if err := c.slack.ReportEvent(c.getUserEventDetails(user, business, fmt.Sprintf("sent biometrics verification link to %s", fullName)), c.Config.NexusEventChannelId); err != nil {
		c.log.Debug(">>>>> ERROR SENDING SLACK MESSAGE: %v", err)
	}
	return response.Success(constant.BiometricsVerificationLinkSentSuccessfully, nil)
}

// ReSendBiometricVerification send biometric verification email to a provided contact
func (c *Core) ReSendBiometricVerification(ctx context.Context, user *models.User, data *dtos.ResendBiometricVerificationDto, source *models.AuditSource) *response.Response {
	// get business
	business, err := c.repo.GetBusiness(ctx, helpers.Map{"id": user.BusinessId})
	if err != nil {
		return response.ServerError(err)
	}

	if business.KYB.DirectorsInformation.BiometricVerification == nil {
		return response.BadRequest(message.BiometricsLinkHadNeverBeenSent)
	}

	if business.KYB.DirectorsInformation.BiometricVerification.Status == constant.KYBDecisionApproved.ToString() {
		return response.BadRequest(message.BiometricsInfoAlreadyApproved)
	}

	biometricsUser, err := c.repo.GetBiometricUser(ctx, helpers.Map{"business_id": business.Id})
	if err != nil {
		return response.ServerError(err)
	}

	if biometricsUser.Status == string(constant.KYBDecisionLinkSent) || biometricsUser.Status == string(constant.KYBDecisionVerificationStarted) {
		return response.BadRequest(message.ErrVerificationAlreadyInProgress)
	}

	email := biometricsUser.Email

	var updateBiometricUser models.BiometricsUser

	if data.Email != nil {
		email = *data.Email
		updateBiometricUser.Email = *data.Email
	}
	firstName := biometricsUser.FirstName
	if data.FirstName != nil {
		firstName = *data.FirstName
		updateBiometricUser.FirstName = *data.FirstName
	}

	lastName := biometricsUser.LastName
	if data.FirstName != nil {
		lastName = *data.LastName
		updateBiometricUser.LastName = *data.LastName
	}

	middleName := biometricsUser.MiddleName
	if data.MiddleName != nil {
		middleName = data.MiddleName
		updateBiometricUser.MiddleName = data.MiddleName
	}

	if data.City != nil {
		updateBiometricUser.City = *data.City
	}
	fullName := helpers.GetFullName(firstName, lastName, middleName)
	if err := c.repo.UpdateBiometricUserById(ctx, biometricsUser.Id, &updateBiometricUser); err != nil {
		return response.ServerError(err)
	}

	// send verification link
	if err = c.sendBiometricsVerificationUrlNotification(ctx, biometricsUser.Id, email, fullName, user); err != nil {
		return response.ServerError(err)
	}

	// approve company info
	var update models.Business
	kybData := business.KYB
	biometricUserData := kybData.DirectorsInformation.BiometricVerification
	biometricUserData.Status = string(constant.KYBDecisionLinkSent)
	decision := models.DecisionData{
		Decision:    string(constant.KYBDecisionLinkSent),
		SubmittedAt: time.Now().UTC(),
		SubmittedBy: fmt.Sprintf("%s %s", user.FirstName, user.LastName),
	}
	biometricUserData.History = append(biometricUserData.History, decision)
	kybData.DirectorsInformation.BiometricVerification = biometricUserData
	update.KYB = kybData

	// update business
	if err = c.repo.UpdateBusinessByID(ctx, business.Id, &update); err != nil {
		return response.ServerError(err)
	}

	// add to audit log
	c.logReSendBiometricsVerification(ctx, user, data, biometricsUser.Id, source)
	// send slack event message
	if err := c.slack.ReportEvent(c.getUserEventDetails(user, business, fmt.Sprintf("resent biometrics verification link to %s", fullName)), c.Config.NexusEventChannelId); err != nil {
		c.log.Debug(">>>>> ERROR SENDING SLACK MESSAGE: %v", err)
	}
	return response.Success(constant.BiometricsVerificationLinkSentSuccessfully, nil)

}

// sendBiometricsVerificationUrlNotification sends the biometrics verification url
func (c *Core) sendBiometricsVerificationUrlNotification(ctx context.Context, userId uuid.UUID, email, name string, user *models.User) error {
	metaData := helpers.Map{
		`object_id`: userId,
	}
	jsonString, _ := json.Marshal(metaData)
	content := map[string]any{
		"metaDataUrl": fmt.Sprintf("%s&metadata=%s", c.Config.MetamapBiometricsLink, string(jsonString)),
		"url":         c.Config.MetamapBiometricsLink,
		"name":        name,
		"email":       email,
		"objectId":    userId,
		"subject":     "Biometrics Verification ",
	}
	emailUser := &models.NotificationUser{
		Email: email,
	}
	return c.SendNotification(ctx, emailUser, constant.NotificationTemplateBiometricsVerificationSent, content)
}

// GetBioMetricVerification get the biometrics verification for a business
func (c *Core) GetBioMetricVerification(ctx context.Context, user *models.User) *response.Response {
	biometricsVerification, err := c.repo.GetBiometricUser(ctx, helpers.Map{"business_id": user.BusinessId})
	if err != nil {
		return response.ServerError(err)
	}

	return response.Success(constant.Success, biometricsVerification)
}
