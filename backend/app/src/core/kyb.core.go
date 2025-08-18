package core

import (
	"context"
	"fmt"
	"strings"
	"time"

	"backend.app/src/common/constant"
	"backend.app/src/common/message"
	"backend.app/src/dtos"
	"github.com/Vaulta-Inc/go-internals/common/constants"
	"github.com/Vaulta-Inc/go-internals/common/helpers"
	"github.com/Vaulta-Inc/go-internals/integrations/banking"
	"github.com/Vaulta-Inc/go-internals/models"
	"github.com/Vaulta-Inc/go-internals/response"
	"github.com/google/uuid"
)

func (c *Core) processBiometricsVerificationVerified(ctx context.Context, event *dtos.MetaMapVerificationDto) *response.Response {
	// get biometrics user
	bioMetricsUser, err := c.repo.GetBiometricUser(ctx, helpers.Map{"id": event.Metadata.ObjectId})
	if err != nil {
		return response.ServerError(err)
	}
	// check if user is verified
	if bioMetricsUser.Status == constant.KYBDecisionApproved.ToString() {
		return response.BadRequest(message.ErrUserBiometricsAlreadyVerified)
	}

	// var reason *string
	// // validate ubo info
	// fullName := fmt.Sprintf("%s %s", director.FirstName, director.LastName)
	// if director.MiddleName != nil {
	// 	fullName = fmt.Sprintf("%s %s %s", director.FirstName, *director.MiddleName, director.LastName)
	// }
	// if helpers.ToSlug(data.SearchParams.FullName) != helpers.ToSlug(fullName) {
	// 	reason = helpers.PointerString("director's name does not match")
	// 	event.Status = string(constants.KYBDecisionRejected)
	// }
	var updateBioMetrics models.BiometricsUser
	updateBioMetrics.Status = getDecisionFromStatus(constant.MetaMapStatus(event.Status))
	updateBioMetrics.VerificationProvider = "metamap"
	updateBioMetrics.VerificationId = event.MatiDashboardUrl
	// update biometrics user
	if err = c.repo.UpdateBiometricUserById(ctx, bioMetricsUser.Id, &updateBioMetrics); err != nil {
		return response.ServerError(err)
	}
	// get business
	business, err := c.repo.GetBusiness(ctx, helpers.Map{"id": bioMetricsUser.BusinessId})
	if err != nil {
		return response.ServerError(err)
	}
	// approve company info
	var update models.Business
	kybData := business.KYB
	biometricsInfo := kybData.DirectorsInformation.BiometricVerification
	biometricsInfo.Status = getDecisionFromStatus(constant.MetaMapStatus(event.Status))
	decision := models.DecisionData{
		Decision:    getDecisionFromStatus(constant.MetaMapStatus(event.Status)),
		SubmittedAt: time.Now().UTC(),
		SubmittedBy: "provider",
	}
	biometricsInfo.History = append(biometricsInfo.History, decision)
	kybData.DirectorsInformation.BiometricVerification = biometricsInfo
	update.KYB = kybData

	// submit company info proper
	if err = c.repo.UpdateBusinessByID(ctx, business.Id, &update); err != nil {
		return response.ServerError(err)
	}

	// send email to user if rejected or verified
	if event.Status != constant.KYBDecisionReviewNeeded.ToString() {
		c.sendBiometricsVerifiedNotification(ctx, event.Status, bioMetricsUser, business)
	}
	fullName := helpers.GetFullName(bioMetricsUser.FirstName, bioMetricsUser.LastName, bioMetricsUser.MiddleName)
	message := fmt.Sprintf("meta map has just %s the biometrics info of %s for (%s) with email - %s", getDecisionFromStatus(constant.MetaMapStatus(event.Status)), fullName, business.CompanyName, business.Email)
	if err = c.slack.ReportEvent(message, c.Config.NexusEventChannelId); err != nil {
		c.log.Debug(">>>>> ERROR SENDING SLACK MESSAGE: %v", err)
	}

	return response.Success(constant.Success, nil)
}

func (c *Core) processBiometricsVerificationExpired(ctx context.Context, event *dtos.MetaMapVerificationDto) *response.Response {
	// get biometrics user
	bioMetricsUser, err := c.repo.GetBiometricUser(ctx, helpers.Map{"id": event.Metadata.ObjectId})
	if err != nil {
		return response.ServerError(err)
	}
	// check if user is verified
	if bioMetricsUser.Status == constant.KYBDecisionApproved.ToString() {
		return response.BadRequest(message.ErrUserBiometricsAlreadyVerified)
	}
	var updateBioMetrics models.BiometricsUser
	status := constants.KYBDecisionRejected.ToString()
	updateBioMetrics.Status = status
	// update biometrics user
	if err = c.repo.UpdateBiometricUserById(ctx, bioMetricsUser.Id, &updateBioMetrics); err != nil {
		return response.ServerError(err)
	}
	// get business
	business, err := c.repo.GetBusiness(ctx, helpers.Map{"id": bioMetricsUser.BusinessId})
	if err != nil {
		return response.ServerError(err)
	}
	// approve company info
	var update models.Business
	kybData := business.KYB
	biometricsInfo := kybData.DirectorsInformation.BiometricVerification
	biometricsInfo.Status = status
	decision := models.DecisionData{
		Decision:    status,
		SubmittedAt: time.Now().UTC(),
		SubmittedBy: "provider",
	}
	biometricsInfo.History = append(biometricsInfo.History, decision)
	kybData.DirectorsInformation.BiometricVerification = biometricsInfo
	update.KYB = kybData

	// submit company info proper
	if err = c.repo.UpdateBusinessByID(ctx, business.Id, &update); err != nil {
		return response.ServerError(err)
	}

	// // send email to user if rejected or verified
	// if event.Status != constant.KYBDecisionReviewNeeded.ToString() {
	// 	c.sendBiometricsVerifiedNotification(ctx, event.Status, bioMetricsUser, business)
	// }
	fullName := helpers.GetFullName(bioMetricsUser.FirstName, bioMetricsUser.LastName, bioMetricsUser.MiddleName)
	message := fmt.Sprintf("meta map has just %s the biometrics info of %s for (%s) with email - %s", status, fullName, business.CompanyName, business.Email)
	if err = c.slack.ReportEvent(message, c.Config.NexusEventChannelId); err != nil {
		c.log.Debug(">>>>> ERROR SENDING SLACK MESSAGE: %v", err)
	}

	return response.Success(constant.Success, nil)
}

func (c *Core) processBiometricsVerificationInputsCompleted(ctx context.Context, event *dtos.MetaMapVerificationDto) *response.Response {
	// get biometrics user
	bioMetricsUser, err := c.repo.GetBiometricUser(ctx, helpers.Map{"id": event.Metadata.ObjectId})
	if err != nil {
		return response.ServerError(err)
	}
	// check if user is verified
	if bioMetricsUser.Status == constant.KYBDecisionApproved.ToString() {
		return response.BadRequest(message.ErrUserBiometricsAlreadyVerified)
	}

	var updateBioMetrics models.BiometricsUser
	updateBioMetrics.Status = constant.KYBDecisionVerificationStarted.ToString()
	// update biometrics user
	if err = c.repo.UpdateBiometricUserById(ctx, bioMetricsUser.Id, &updateBioMetrics); err != nil {
		return response.ServerError(err)
	}

	// get business
	business, err := c.repo.GetBusiness(ctx, helpers.Map{"id": bioMetricsUser.BusinessId})
	if err != nil {
		return response.ServerError(err)
	}
	// approve company info
	var update models.Business
	kybData := business.KYB
	biometricsInfo := kybData.DirectorsInformation.BiometricVerification

	// check if user is verified
	if biometricsInfo.Status == constant.KYBDecisionApproved.ToString() {
		return response.BadRequest(message.ErrUserBiometricsAlreadyVerified)
	}

	biometricsInfo.Status = constant.KYBDecisionVerificationStarted.ToString()
	decision := models.DecisionData{
		Decision:    constant.KYBDecisionVerificationStarted.ToString(),
		SubmittedAt: time.Now().UTC(),
		SubmittedBy: "provider",
	}
	biometricsInfo.History = append(biometricsInfo.History, decision)
	kybData.DirectorsInformation.BiometricVerification = biometricsInfo
	update.KYB = kybData

	// submit company info proper
	if err = c.repo.UpdateBusinessByID(ctx, business.Id, &update); err != nil {
		return response.ServerError(err)
	}
	fullName := helpers.GetFullName(bioMetricsUser.FirstName, bioMetricsUser.LastName, bioMetricsUser.MiddleName)
	message := fmt.Sprintf("meta map has just started biometrics info verification of %s for (%s) with email - %s", fullName, business.CompanyName, business.Email)
	if err = c.slack.ReportEvent(message, c.Config.NexusEventChannelId); err != nil {
		c.log.Debug(">>>>> ERROR SENDING SLACK MESSAGE: %v", err)
	}

	return response.Success(constant.Success, nil)
}

func (c *Core) sendBiometricsVerifiedNotification(ctx context.Context, status string, user *models.BiometricsUser, business *models.Business) error {
	content := map[string]interface{}{
		"status":  status,
		"name":    user.FirstName,
		"email":   user.Email,
		"subject": "Biometrics Verification",
	}
	emailUser := &models.NotificationUser{
		Email: user.Email,
	}
	return c.SendNotification(ctx, emailUser, constant.NotificationTemplateBiometricsVerificationCompleted, content)
}

func (c *Core) sendDirectorsVerifiedNotification(ctx context.Context, status string, director *models.Director) error {
	content := helpers.Map{
		"status":  status,
		"name":    director.FirstName,
		"email":   director.Email,
		"subject": "Directors Verification",
	}
	emailUser := &models.NotificationUser{
		Email: director.Email,
	}
	return c.SendNotification(ctx, emailUser, constant.NotificationTemplateDirectorVerificationCompleted, content)
}

func getDecisionFromStatus(status constant.MetaMapStatus) string {
	metaMap := map[constant.MetaMapStatus]constant.KYBDecision{
		constant.MetaMapStatusRejected:     constant.KYBDecisionRejected,
		constant.MetaMapStatusVerified:     constant.KYBDecisionApproved,
		constant.MetaMapStatusReviewNeeded: constant.KYBDecisionReviewNeeded,
	}
	return metaMap[status].ToString()
}

func (c *Core) processDirectorVerificationVerified(ctx context.Context, event *dtos.MetaMapVerificationDto) *response.Response {
	// get director
	director, err := c.repo.GetDirector(ctx, helpers.Map{"id": event.Metadata.ObjectId})
	if err != nil {
		return response.ServerError(err)
	}
	// check if user is verified
	if director.Status == constant.KYBDecisionApproved.ToString() {
		return response.BadRequest(message.ErrDirectorAlreadyVerified)
	}
	data := event.Step.Data[0]
	var reason *string
	// validate director info
	if director.ValidIdNumber != data.SearchParams.DocumentNumber {
		reason = helpers.PointerString("director's identification number does not match")
		event.Status = string(constants.KYBDecisionRejected)
	}

	fullName := fmt.Sprintf("%s %s", director.FirstName, director.LastName)
	if director.MiddleName != nil {
		fullName = fmt.Sprintf("%s %s %s", director.FirstName, *director.MiddleName, director.LastName)
	}
	if helpers.ToSlug(data.SearchParams.FullName) != helpers.ToSlug(fullName) {
		reason = helpers.PointerString("director's name does not match")
		event.Status = string(constants.KYBDecisionRejected)
	}

	var directorUpdate models.Director
	directorUpdate.Status = getDecisionFromStatus(constant.MetaMapStatus(event.Status))

	historyData := director.DirectorDecisionHistory
	historyData.Status = getDecisionFromStatus(constant.MetaMapStatus(event.Status))
	decision := models.DecisionData{
		Decision:    getDecisionFromStatus(constant.MetaMapStatus(event.Status)),
		SubmittedAt: time.Now().UTC(),
		SubmittedBy: "provider",
	}
	if reason != nil {
		decision.Reason = reason
	}
	historyData.History = append(historyData.History, decision)
	directorUpdate.DirectorDecisionHistory = historyData

	// update biometrics user
	if err = c.repo.UpdateDirectorByID(ctx, director.Id, &directorUpdate); err != nil {
		return response.ServerError(err)
	}

	if err = c.approveDirectorsSection(ctx, director.BusinessId); err != nil {
		return response.ServerError(err)
	}

	// send email to user if rejected or verified
	if event.Status != constant.KYBDecisionReviewNeeded.ToString() {
		c.sendDirectorsVerifiedNotification(ctx, event.Status, director)
	}

	// send slack notification
	message := fmt.Sprintf("meta map has just %s the director info of %s with email - %s", getDecisionFromStatus(constant.MetaMapStatus(event.Status)), fullName, director.Email)
	if err = c.slack.ReportEvent(message, c.Config.NexusEventChannelId); err != nil {
		c.log.Debug(">>>>> ERROR SENDING SLACK MESSAGE: %v", err)
	}

	return response.Success(constant.Success, nil)
}

func (c *Core) processDirectorVerificationExpired(ctx context.Context, event *dtos.MetaMapVerificationDto) *response.Response {
	// get director
	director, err := c.repo.GetDirector(ctx, helpers.Map{"id": event.Metadata.ObjectId})
	if err != nil {
		return response.ServerError(err)
	}
	// check if user is verified
	if director.Status == constant.KYBDecisionApproved.ToString() {
		return response.BadRequest(message.ErrDirectorAlreadyVerified)
	}

	if director.Status != constants.KYBDecisionRejected.ToString() {
		var directorUpdate models.Director
		directorUpdate.Status = constants.KYBDecisionRejected.ToString()

		historyData := director.DirectorDecisionHistory
		historyData.Status = constants.KYBDecisionRejected.ToString()
		decision := models.DecisionData{
			Decision:    constants.KYBDecisionRejected.ToString(),
			SubmittedAt: time.Now().UTC(),
			Reason:      helpers.PointerString("invalid uploaded file"),
			SubmittedBy: "provider",
		}
		historyData.History = append(historyData.History, decision)
		directorUpdate.DirectorDecisionHistory = historyData

		// update director info
		if err = c.repo.UpdateDirectorByID(ctx, director.Id, &directorUpdate); err != nil {
			return response.ServerError(err)
		}
	}
	fullName := helpers.GetFullName(director.FirstName, director.LastName, director.MiddleName)
	// send slack notification
	message := fmt.Sprintf("meta map has just rejected the director info of %s with email - %s", fullName, director.Email)
	if err = c.slack.ReportEvent(message, c.Config.NexusEventChannelId); err != nil {
		c.log.Debug(">>>>> ERROR SENDING SLACK MESSAGE: %v", err)
	}

	return response.Success(constant.Success, nil)
}

func (c *Core) processDirectorVerificationInputCompleted(ctx context.Context, event *dtos.MetaMapVerificationDto) *response.Response {
	// get director
	director, err := c.repo.GetDirector(ctx, helpers.Map{"id": event.Metadata.ObjectId})
	if err != nil {
		return response.ServerError(err)
	}
	// check if user is verified
	if director.Status == constant.KYBDecisionApproved.ToString() {
		return response.BadRequest(message.ErrDirectorAlreadyVerified)
	}

	var directorUpdate models.Director
	directorUpdate.Status = constant.KYBDecisionVerificationStarted.ToString()

	historyData := director.DirectorDecisionHistory
	historyData.Status = constants.KYBDecisionVerificationSubmitted.ToString()
	decision := models.DecisionData{
		Decision:    constants.KYBDecisionVerificationSubmitted.ToString(),
		SubmittedAt: time.Now().UTC(),
		SubmittedBy: "provider",
	}
	historyData.History = append(historyData.History, decision)
	directorUpdate.DirectorDecisionHistory = historyData

	// update director
	if err = c.repo.UpdateDirectorByID(ctx, director.Id, &directorUpdate); err != nil {
		return response.ServerError(err)
	}
	fullName := helpers.GetFullName(director.FirstName, director.LastName, director.MiddleName)
	// send slack notification
	message := fmt.Sprintf("meta map has started director info verification for %s with email - %s", fullName, director.Email)
	if err = c.slack.ReportEvent(message, c.Config.NexusEventChannelId); err != nil {
		c.log.Debug(">>>>> ERROR SENDING SLACK MESSAGE: %v", err)
	}

	return response.Success(constant.Success, nil)
}

func (c *Core) approveDirectorsSection(ctx context.Context, businessId uuid.UUID) error {
	// if director is the last to be approved, approve the sub section
	existingDirectors, err := c.repo.GetMultipleDirectors(ctx, helpers.Map{"business_id": businessId})
	if err != nil && err != message.ErrDirectorNotFound {
		return err
	}
	var unapprovedDirectors int
	for _, director := range existingDirectors {
		if director.Status != constant.DirectorStatusApproved.String() {
			unapprovedDirectors++
		}
	}

	c.log.Debug("existing - %v :unapproved - %v", existingDirectors, unapprovedDirectors)
	//all directors have been approved
	if unapprovedDirectors == 0 && len(existingDirectors) > 0 {
		// get business
		business, err := c.repo.GetBusiness(ctx, helpers.Map{"id": businessId})
		if err != nil {
			return err
		}
		var update models.Business
		kybData := business.KYB
		dirInfo := kybData.DirectorsInformation.DirectorsInformation
		dirInfo.Status = string(constant.KYBDecisionApproved)
		decision := models.DecisionData{
			Decision:    string(constant.KYBDecisionApproved),
			SubmittedAt: time.Now().UTC(),
			SubmittedBy: "provider",
		}
		dirInfo.History = append(dirInfo.History, decision)
		kybData.DirectorsInformation.DirectorsInformation = dirInfo
		update.KYB = kybData

		// submit company info proper
		if err = c.repo.UpdateBusinessByID(ctx, business.Id, &update); err != nil {
			return err
		}
	}

	return nil
}

func (c *Core) processCustomerIdentificationAwaitingDoc(ctx context.Context, event *banking.AnchorCustomerIdentification) *response.Response {
	data := event.Data
	// get business provider
	businessProvider, err := c.repo.GetBusinessProvider(ctx, helpers.Map{"provider": constants.ProviderAnchor, "provider_id": data.Relationships.Customer.Data.Id})
	if err != nil {
		return response.ServerError(err)
	}

	// get business
	business, err := c.repo.GetBusiness(ctx, helpers.Map{"id": businessProvider.BusinessId})
	if err != nil {
		return response.ServerError(err)
	}
	// get account
	account, err := c.repo.GetAccount(ctx, helpers.Map{"currency": constants.CurrencyNGN, "business_id": businessProvider.BusinessId})
	if err != nil {
		return response.ServerError(err)
	}
	// get approval
	approval, err := c.repo.GetApproval(ctx, helpers.Map{"business_id": business.Id, "type": constants.ApprovalTypeCreateAccount, "object_id": account.Id})
	if err != nil {
		return response.ServerError(err)
	}
	requiredDocuments := data.Attributes.RequiredDocuments
	documents := data.Relationships.Documents.Data

	// create requested docs
	for i := 0; i < len(documents); i++ {
		// ensure document has not been created for business
		providerDoc, err := c.repo.GetProviderDocument(ctx, helpers.Map{"business_id": business.Id, "provider": constants.ProviderAnchor, "document_type": requiredDocuments[i].Type})
		if err != nil && err != message.ErrProviderDocumentNotFound {
			return response.BadRequest(err)
		}
		if providerDoc == nil {
			newDocument := &models.ProviderDocument{
				BusinessId:   business.Id,
				Provider:     constants.ProviderAnchor.String(),
				ProviderId:   documents[i].Id,
				DocumentType: requiredDocuments[i].Type,
				Description:  requiredDocuments[i].Description,
				Status:       constants.KYBDecisionNew.ToString(),
			}

			if _, err = c.repo.CreateProviderDocument(ctx, newDocument); err != nil {
				return response.ServerError(err)
			}
		}

	}

	// create approval change history
	changeHistory := &models.ChangeHistory{
		BusinessId:  business.Id,
		ObjectRef:   "approval",
		ObjectId:    approval.Id,
		Status:      constants.HistoryStatusDocumentSubmitted.ToString(),
		Comment:     helpers.PointerString(constant.KybDocumentsProvided),
		SubmittedBy: constants.ProviderAnchor.String(),
	}

	_, err = c.repo.CreateChangeHistory(ctx, changeHistory)
	if err != nil {
		c.log.Debug(">>>>> Error creating change history ; %v", err)
	}

	//  send to slack
	message := fmt.Sprintf("anchor has just requested for the following documents %s to approve KYB for %s with email %s", getDocumentsString(requiredDocuments), business.CompanyName, business.Email)
	if err = c.slack.ReportEvent(message, c.Config.NexusEventChannelId); err != nil {
		c.log.Debug(">>>>> ERROR SENDING SLACK MESSAGE: %v", err)
	}

	return response.Success(constant.Success, nil)
}

func getDocumentsString(documents []banking.AnchorRequiredDocument) string {
	var docString string
	for _, doc := range documents {
		docString += fmt.Sprintf("%s, ", strings.ToUpper(helpers.FromUnderscore(doc.Type)))
	}
	return docString
}

func (c *Core) processAnchorDocumentApproved(ctx context.Context, event *banking.AnchorDocumentVerificationDto, status string) *response.Response {
	data := event.Data

	// get business provider
	businessProvider, err := c.repo.GetBusinessProvider(ctx, helpers.Map{"provider": constants.ProviderAnchor, "provider_id": data.Relationships.Customer.Data.Id})
	if err != nil {
		return response.ServerError(err)
	}
	// get provider document
	providerDocument, err := c.repo.GetProviderDocument(ctx, helpers.Map{"provider": constants.ProviderAnchor, "provider_id": data.Relationships.Documents.Data[0].Id, "business_id": businessProvider.BusinessId})
	if err != nil {
		return response.ServerError(err)
	}

	// update provider document
	if err = c.repo.UpdateProviderDocumentById(ctx, providerDocument.Id, helpers.Map{"status": constants.KYBDecisionApproved}); err != nil {
		return response.ServerError(err)
	}

	// get business
	business, err := c.repo.GetBusiness(ctx, helpers.Map{"id": providerDocument.BusinessId})
	if err != nil {
		return response.ServerError(err)
	}
	// get account
	account, err := c.repo.GetAccount(ctx, helpers.Map{"business_id": providerDocument.BusinessId, "currency": constants.CurrencyNGN})
	if err != nil {
		return response.ServerError(err)
	}
	// get approval
	approval, err := c.repo.GetApproval(ctx, helpers.Map{"object_id": account.Id, "object_ref": "account"})
	if err != nil {
		return response.ServerError(err)
	}

	// create approval change history
	changeHistory := &models.ChangeHistory{
		BusinessId:  business.Id,
		ObjectRef:   "approval",
		ObjectId:    approval.Id,
		Status:      fmt.Sprintf("document-%s", status),
		Comment:     helpers.PointerString(fmt.Sprintf("provider %s %s documents", status, helpers.FromUnderscore(providerDocument.DocumentType))),
		SubmittedBy: constants.ProviderAnchor.String(),
	}

	_, err = c.repo.CreateChangeHistory(ctx, changeHistory)
	if err != nil {
		c.log.Debug(">>>>> Error creating change history ; %v", err)
	}
	// send message to slack
	message := fmt.Sprintf("anchor has %s the %s document for %s - %s", status, strings.ToUpper(helpers.FromUnderscore(providerDocument.DocumentType)), business.CompanyName, business.Email)
	if err = c.slack.ReportEvent(message, c.Config.NexusEventChannelId); err != nil {
		c.log.Debug(">>>>> ERROR SENDING SLACK MESSAGE: %v", err)
	}

	return response.Success(constant.Success, nil)
}

func (c *Core) processCustomerIdentificationApproved(ctx context.Context, event *banking.AnchorCustomerIdentification) *response.Response {
	data := event.Data
	// get business provider
	businessProvider, err := c.repo.GetBusinessProvider(ctx, helpers.Map{"provider": constants.ProviderAnchor, "provider_id": data.Relationships.Customer.Data.Id})
	if err != nil {
		return response.ServerError(err)
	}

	// get business
	business, err := c.repo.GetBusiness(ctx, helpers.Map{"id": businessProvider.BusinessId})
	if err != nil {
		return response.ServerError(err)
	}
	// get account
	account, err := c.repo.GetAccount(ctx, helpers.Map{"currency": constants.CurrencyNGN, "business_id": businessProvider.BusinessId})
	if err != nil {
		return response.ServerError(err)
	}
	// get approval
	approval, err := c.repo.GetApproval(ctx, helpers.Map{"business_id": business.Id, "type": constants.ApprovalTypeCreateAccount, "object_id": account.Id})
	if err != nil {
		return response.ServerError(err)
	}

	// create approval change history
	changeHistory := &models.ChangeHistory{
		BusinessId:  business.Id,
		ObjectRef:   "approval",
		ObjectId:    approval.Id,
		Status:      constants.HistoryStatusApproved.ToString(),
		Comment:     helpers.PointerString("provider approved kyb"),
		SubmittedBy: constants.ProviderAnchor.String(),
	}

	_, err = c.repo.CreateChangeHistory(ctx, changeHistory)
	if err != nil {
		c.log.Debug(">>>>> Error creating change history ; %v", err)
	}

	//  send to slack
	message := fmt.Sprintf("anchor has just approved KYB for %s with email %s", business.CompanyName, business.Email)
	if err = c.slack.ReportEvent(message, c.Config.NexusEventChannelId); err != nil {
		c.log.Debug(">>>>> ERROR SENDING SLACK MESSAGE: %v", err)
	}

	anchorAcc, err := c.banking.Anchor.CreateDepositAccount(businessProvider.ProviderId, banking.AnchorProductNameCurrent.ToString())
	if err != nil {
		return response.ServerError(err)
	}
	c.log.Info(">>>>> Anchor Account Created ; %v", anchorAcc)
	return response.Success(constant.Success, nil)
}
