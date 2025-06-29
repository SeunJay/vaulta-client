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

func (c *Core) FullNameSplitDirectorsAndBiometricUsers(ctx context.Context, user *models.User) *response.Response {
	existingDirectors, err := c.repo.GetMultipleDirectors(ctx, nil)
	if err != nil {
		return response.ServerError(err)
	}

	directorsUpdates := make([]*models.Director, len(existingDirectors))
	updatedAt := time.Now().UTC()

	for i, director := range existingDirectors {
		name := splitFullName(director.FullName)
		directorsUpdates[i] = &models.Director{
			Id:         director.Id,
			FirstName:  name.FirstName,
			LastName:   name.LastName,
			MiddleName: name.MiddleName,
			UpdatedAt:  updatedAt,
		}
	}
	err = c.repo.UpdateMultipleDirectors(ctx, directorsUpdates)
	if err != nil {
		c.log.Debug("error updating directors - %v", err)
		return response.ServerError(err)
	}

	existingBiometricUsers, err := c.repo.GetMultipleBiometricUsers(ctx, nil)
	if err != nil {
		return response.ServerError(err)
	}

	biometricUsersUpdates := make([]*models.BiometricsUser, len(existingBiometricUsers))
	for i, biometricUser := range existingBiometricUsers {
		name := splitFullName(biometricUser.Name)
		biometricUsersUpdates[i] = &models.BiometricsUser{
			Id:         biometricUser.Id,
			FirstName:  name.FirstName,
			LastName:   name.LastName,
			MiddleName: name.MiddleName,
		}
	}
	err = c.repo.UpdateMultipleBiometricUsers(ctx, biometricUsersUpdates)
	if err != nil {
		c.log.Debug("error updating biometric users - %v", err)
		return response.ServerError(err)
	}
	return response.Success(constant.Success, nil)
}

type nameUpdate struct {
	FirstName  string  `json:"first_name"`
	LastName   string  `json:"last_name"`
	MiddleName *string `json:"middle_name"`
}

func splitFullName(name string) (split nameUpdate) {
	fullName := strings.Split(name, " ")
	switch len(fullName) {
	case 1:
		split.LastName = fullName[0]
		split.FirstName = fullName[0]
	case 2:
		split.LastName = fullName[0]
		split.FirstName = fullName[1]
	case 3:
		split.LastName = fullName[0]
		split.FirstName = fullName[1]
		split.MiddleName = &fullName[2]
	}
	return
}
