package core

import (
	"context"
	"errors"
	"fmt"
	"strings"
	"time"

	"backend.app/src/common/constant"
	"backend.app/src/common/message"
	"backend.app/src/dtos"
	"github.com/Vaulta-Inc/go-internals/common/constants"
	"github.com/Vaulta-Inc/go-internals/common/helpers"
	"github.com/Vaulta-Inc/go-internals/models"
	"github.com/Vaulta-Inc/go-internals/response"
)

// GetBusiness gets a single business
func (c *Core) GetBusiness(ctx context.Context, user *models.User) *response.Response {
	business, err := c.repo.GetBusiness(ctx, helpers.Map{"id": user.BusinessId})
	if err != nil {
		return response.ServerError(err)
	}

	return response.Success(constant.Success, business)
}

func (c *Core) processCompanyInfoVerificationVerified(ctx context.Context, event *dtos.MetaMapVerificationDto) *response.Response {
	// get business
	business, err := c.repo.GetBusiness(ctx, helpers.Map{"id": event.Metadata.ObjectId})
	if err != nil {
		return response.ServerError(err)
	}

	if business.KYB.BusinessInformation.CompanyInformation.Status == constant.KYBDecisionApproved.ToString() {
		return response.BadRequest(message.ErrCompanyInfoAlreadyApproved)
	}

	// approve company info
	var update models.Business
	kybData := business.KYB
	companyInfo := kybData.BusinessInformation.ContactPersonInformation
	companyInfo.Status = getDecisionFromStatus(constant.MetaMapStatus(event.Status))
	decision := models.DecisionData{
		Decision:    getDecisionFromStatus(constant.MetaMapStatus(event.Status)),
		SubmittedAt: time.Now().UTC(),
		SubmittedBy: "provider",
	}
	companyInfo.History = append(companyInfo.History, decision)
	kybData.BusinessInformation.CompanyInformation = companyInfo
	update.KYB = kybData

	// submit company info proper
	if err = c.repo.UpdateBusinessByID(ctx, business.Id, &update); err != nil {
		return response.ServerError(err)
	}

	// send email to user if rejected or verified
	if event.Status != constant.KYBDecisionReviewNeeded.ToString() {
		c.sendCompanyInfoVerificationNotification(ctx, event.Status, business)
	}

	return response.Success(constant.Success, nil)
}

func (c *Core) sendCompanyInfoVerificationNotification(ctx context.Context, status string, business *models.Business) error {
	content := helpers.Map{
		"status":  status,
		"name":    business.CompanyName,
		"email":   business.Email,
		"subject": "Business Verification",
	}
	emailUser := &models.NotificationUser{
		Email: business.Email,
	}
	return c.SendNotification(ctx, emailUser, constant.NotificationTemplateBusinessVerificationCompleted, content)
}

// HandleMetaMapIncNumberVerification handle the meta map registration number verification
func (c *Core) HandleMetaMapIncNumberVerification(ctx context.Context, event *dtos.MetaMapCompanyInfo) *response.Response {
	if event.MetaData.Entity == "business" {
		return c.handleMetaMapIncNumberVerification(ctx, event)
	}
	if event.MetaData.Entity == "entityWithShares" {
		return c.handleMetaMapEntityWithSharesVerification(ctx, event)
	}

	return response.Success(constant.Success, nil)
}

func (c *Core) handleMetaMapIncNumberVerification(ctx context.Context, event *dtos.MetaMapCompanyInfo) *response.Response {
	business, err := c.repo.GetBusiness(ctx, helpers.Map{"id": event.MetaData.Id})
	if err != nil {
		return response.ServerError(err)
	}

	c.log.Debug(">>>> HandleMetaMapIncNumberVerification body : %v", event)
	if event.Error != nil && event.Data == nil {
		c.log.Debug(">>>> HandleMetaMapIncNumberVerification Error : %v", event.Error.Message)
		reason := fmt.Sprintf("company with incorporation number %s not found", business.IncorporationNumber)
		return c.registerCompanyInfoVerification(ctx, business, constant.KYBDecisionRejected, &reason)
	}

	if event.Data != nil {
		// check company status
		if strings.ToLower(event.Data.Status) != string(constant.BusinessStatusActive) {
			// invalidate company info
			reason := constant.CompanyNotActive
			return c.registerCompanyInfoVerification(ctx, business, constant.KYBDecisionRejected, &reason)
		}
		// compare company name
		if business.Slug != helpers.ToSlug(event.Data.CompanyName) {
			// invalidate company info
			reason := constant.CompanyNameDoesNotMatch
			return c.registerCompanyInfoVerification(ctx, business, constant.KYBDecisionRejected, &reason)
		}

		// compare company registration date
		registeredOn := helpers.StringToDateTime(helpers.ExtractDateFromDateTime(event.Data.RegistrationDate), constants.TimeLayout1)
		if !registeredOn.Equal(*business.IncorporationDate) {
			// invalidate company info
			reason := constant.IncorporationDateDoesNotMatch
			return c.registerCompanyInfoVerification(ctx, business, constant.KYBDecisionRejected, &reason)
		}

		// validate company info
		return c.registerCompanyInfoVerification(ctx, business, constant.KYBDecisionApproved, nil)
	}
	return response.Success(constant.Success, nil)
}

func (c *Core) handleMetaMapEntityWithSharesVerification(ctx context.Context, event *dtos.MetaMapCompanyInfo) *response.Response {
	entityWithShares, err := c.repo.GetEntityWithShares(ctx, helpers.Map{"id": event.MetaData.Id})
	if err != nil {
		return response.ServerError(err)
	}

	c.log.Debug(">>>> HandleMetaMapIncNumberVerification body : %v", event)
	if event.Error != nil && event.Data == nil {
		c.log.Debug(">>>> HandleMetaMapIncNumberVerification Error : %v", event.Error.Message)
		reason := fmt.Sprintf("company with incorporation number %s not found", entityWithShares.IncorporationNumber)
		return c.registerEntityWithSharesVerification(ctx, entityWithShares, constant.KYBDecisionRejected, &reason)
	}

	if event.Data != nil {
		// check company status
		if strings.ToLower(event.Data.Status) != string(constant.BusinessStatusActive) {
			// invalidate company info
			reason := constant.CompanyNotActive
			return c.registerEntityWithSharesVerification(ctx, entityWithShares, constant.KYBDecisionRejected, &reason)
		}
		// compare company name
		if helpers.ToSlug(entityWithShares.Name) != helpers.ToSlug(event.Data.CompanyName) {
			// invalidate company info
			reason := constant.CompanyNameDoesNotMatch
			return c.registerEntityWithSharesVerification(ctx, entityWithShares, constant.KYBDecisionRejected, &reason)
		}

		// validate company info
		return c.registerEntityWithSharesVerification(ctx, entityWithShares, constant.KYBDecisionApproved, nil)
	}
	return response.Success(constant.Success, nil)
}

func (c *Core) registerCompanyInfoVerification(ctx context.Context, business *models.Business, decision constant.KYBDecision, reason *string) *response.Response {
	kybData := business.KYB
	if decision == constant.KYBDecisionApproved {
		kybData.IncorporationNumberConfirmed = true
	}
	kybData.IncorporationNumberVerificationStatus = decision.ToString()
	kybData.BusinessInformation.CompanyInformation = &models.KYBDecisionData{
		Status: string(decision),
		History: []models.DecisionData{
			{
				Decision:    string(decision),
				SubmittedAt: time.Now().UTC(),
				SubmittedBy: fmt.Sprintf("provider"),
				Reason:      reason,
			},
		},
	}

	update := models.Business{
		KYB: kybData,
	}

	if business.Status != constant.BusinessStatusUndergoingKYB.ToString() {
		update.Status = constant.BusinessStatusUndergoingKYB.ToString()
	}

	// submit company info proper
	if err := c.repo.UpdateBusinessByID(ctx, business.Id, &update); err != nil {
		return response.ServerError(err)
	}

	return response.Success(constant.Success, nil)
}

func (c *Core) registerEntityWithSharesVerification(ctx context.Context, entity *models.EntityWithShares, decision constant.KYBDecision, reason *string) *response.Response {
	var update models.EntityWithShares
	update.IncorporationNumberVerificationStatus = decision.ToString()
	historyData := entity.EntityDecisionHistory
	historyData.Status = decision.ToString()
	decisionData := models.DecisionData{
		Decision:    decision.ToString(),
		SubmittedAt: time.Now().UTC(),
		Reason:      reason,
		SubmittedBy: "provider",
	}
	historyData.History = append(historyData.History, decisionData)
	update.EntityDecisionHistory = historyData

	// update entity data
	if err := c.repo.UpdateEntityWithSharesByID(ctx, entity.Id, &update); err != nil {
		return response.ServerError(err)
	}

	return response.Success(constant.Success, nil)
}

func (c *Core) HandleMetaMapBvnVerification(ctx context.Context, event *dtos.MetaMapBvnVerificationDto) *response.Response {
	c.log.Debug(">>>> HandleMetaMapBvnVerification body : %v", event)
	if event.Error != nil {
		c.log.Debug(">>>> HandleMetaMapBvnVerification Error : %v", event.Error.Message)
		return response.BadRequest(errors.New(event.Error.Message))
	}

	if event.Data != nil {
		data := event.Data
		// get director with bvn number
		director, err := c.repo.GetDirector(ctx, helpers.Map{"id": event.MetaData.DirectorId, "bvn": data.Bvn})
		if err != nil {
			return response.ServerError(err)
		}
		// check company status
		firstName, lastName := helpers.ExtractFirstNameAndLastName(director.FullName)
		c.log.Debug("%s - %s", strings.ToLower(data.LastName), strings.ToLower(lastName))
		c.log.Debug("%s - %s", strings.ToLower(data.FirstName), strings.ToLower(firstName))

		if strings.ToLower(data.LastName) != strings.ToLower(lastName) {
			// invalidate director last name
			reason := constant.DirectorLastNameDoesNotMatch
			return c.registerDirectorBvnVerification(ctx, director, constant.KYBDecisionRejected, &reason)
		}
		if strings.ToLower(data.FirstName) != strings.ToLower(firstName) {
			// invalidate director first name
			reason := constant.DirectorFirstNameDoesNotMatch
			return c.registerDirectorBvnVerification(ctx, director, constant.KYBDecisionRejected, &reason)
		}

		// compare company registration date
		dateOfBirth := helpers.StringToDateTime(helpers.ExtractDateFromDateTime(event.Data.DateOfBirth), constants.TimeLayout2)
		c.log.Debug("%v - %v", dateOfBirth, director.DateOfBirth)
		if !dateOfBirth.Equal(director.DateOfBirth) {
			// invalidate director date of birth info
			reason := constant.DirectorDateOfBirthDoesNotMatch
			return c.registerDirectorBvnVerification(ctx, director, constant.KYBDecisionRejected, &reason)
		}

		// validate company info
		return c.registerDirectorBvnVerification(ctx, director, constant.KYBDecisionApproved, nil)
	}
	return response.Success(constant.Success, nil)
}

func (c *Core) registerDirectorBvnVerification(ctx context.Context, director *models.Director, decision constant.KYBDecision, reason *string) *response.Response {
	var directorUpdate models.Director
	if decision == constant.KYBDecisionApproved {
		director.BvnVerified = true
	}

	directorUpdate.BvnVerificationStatus = helpers.PointerString(decision.ToString())
	directorUpdate.BvnVerified = true

	directorHistory := director.DirectorDecisionHistory
	directorHistory.Status = decision.ToString()
	decisionData := models.DecisionData{
		Decision:    decision.ToString(),
		SubmittedAt: time.Now().UTC(),
		SubmittedBy: fmt.Sprintf("provider"),
		Reason:      reason,
	}
	directorHistory.History = append(directorHistory.History, decisionData)
	directorUpdate.DirectorDecisionHistory = directorHistory

	// update director data
	if err := c.repo.UpdateDirectorByID(ctx, director.Id, &directorUpdate); err != nil {
		return response.ServerError(err)
	}

	return response.Success(constant.Success, nil)
}
