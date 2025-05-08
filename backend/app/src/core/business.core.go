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
		SubmittedBy: "meta map webhook",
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
	if event.Error != nil {
		return response.BadRequest(errors.New(event.Error.Message))
	}

	if event.Data != nil {
		// get business with registration number
		rcNumber := strings.TrimPrefix(event.Data.CacNumber, event.Data.Type)
		business, err := c.repo.GetBusiness(ctx, helpers.Map{"incorporation_number": rcNumber})
		if err != nil {
			return response.ServerError(err)
		}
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

func (c *Core) registerCompanyInfoVerification(ctx context.Context, business *models.Business, decision constant.KYBDecision, reason *string) *response.Response {
	kybData := business.KYB
	if decision == constant.KYBDecisionApproved {
		kybData.IncorporationNumberConfirmed = true
	}
	kybData.BusinessInformation.CompanyInformation = &models.KYBDecisionData{
		Status: string(decision),
		History: []models.DecisionData{
			{
				Decision:    string(decision),
				SubmittedAt: time.Now().UTC(),
				SubmittedBy: fmt.Sprintf("meta map"),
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
