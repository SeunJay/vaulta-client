package core

import (
	"context"
	"time"

	"backend.app/src/common/constants"
	"backend.app/src/common/message"
	"backend.app/src/dtos"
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
	if bioMetricsUser.Status == constants.KYBDecisionApproved.ToString() {
		return response.BadRequest(message.ErrUserBiometricsAlreadyVerified)
	}
	var updateBioMetrics models.BiometricsUser
	updateBioMetrics.Status = getDecisionFromStatus(constants.MetaMapStatus(event.Status))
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
	biometricsInfo.Status = getDecisionFromStatus(constants.MetaMapStatus(event.Status))
	decision := models.DecisionData{
		Decision:    getDecisionFromStatus(constants.MetaMapStatus(event.Status)),
		SubmittedAt: time.Now().UTC(),
		SubmittedBy: "meta map webhook",
	}
	biometricsInfo.History = append(biometricsInfo.History, decision)
	kybData.DirectorsInformation.BiometricVerification = biometricsInfo
	update.KYB = kybData

	// submit company info proper
	if err = c.repo.UpdateBusinessByID(ctx, business.Id, &update); err != nil {
		return response.ServerError(err)
	}

	// send email to user if rejected or verified
	if event.Status != constants.KYBDecisionReviewNeeded.ToString() {
		c.sendBiometricsVerifiedNotification(ctx, event.Status, bioMetricsUser, business)
	}

	return response.Success(constants.Success, nil)
}

func (c *Core) sendBiometricsVerifiedNotification(ctx context.Context, status string, user *models.BiometricsUser, business *models.Business) error {
	content := map[string]interface{}{
		"status":  status,
		"name":    user.Name,
		"email":   user.Email,
		"subject": "Biometrics Verification",
	}
	emailUser := &models.NotificationUser{
		Email: user.Email,
	}
	return c.SendNotification(ctx, emailUser, models.NotificationTemplateBiometricsVerificationCompleted, content)
}

func (c *Core) sendDirectorsVerifiedNotification(ctx context.Context, status string, user *models.Director) error {
	content := map[string]interface{}{
		"status":  status,
		"name":    user.FullName,
		"email":   user.Email,
		"subject": "Directors Verification",
	}
	emailUser := &models.NotificationUser{
		Email: user.Email,
	}
	return c.SendNotification(ctx, emailUser, models.NotificationTemplateDirectorVerificationCompleted, content)
}

func getDecisionFromStatus(status constants.MetaMapStatus) string {
	metaMap := map[constants.MetaMapStatus]constants.KYBDecision{
		constants.MetaMapStatusRejected:     constants.KYBDecisionRejected,
		constants.MetaMapStatusVerified:     constants.KYBDecisionApproved,
		constants.MetaMapStatusReviewNeeded: constants.KYBDecisionReviewNeeded,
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
	if director.Status == constants.KYBDecisionApproved.ToString() {
		return response.BadRequest(message.ErrDirectorAlreadyVerified)
	}

	var directorUpdate models.Director
	directorUpdate.Status = getDecisionFromStatus(constants.MetaMapStatus(event.Status))
	// update biometrics user
	if err = c.repo.UpdateDirectorByID(ctx, director.Id, &directorUpdate); err != nil {
		return response.ServerError(err)
	}

	if err = c.approveDirectorsSection(ctx, director.BusinessId); err != nil {
		return response.ServerError(err)
	}

	// send email to user if rejected or verified
	if event.Status != constants.KYBDecisionReviewNeeded.ToString() {
		c.sendDirectorsVerifiedNotification(ctx, event.Status, director)
	}

	return response.Success(constants.Success, nil)
}

func (c *Core) approveDirectorsSection(ctx context.Context, businessId uuid.UUID) error {

	// if director is the last to be approved, approve the sub section
	existingDirectors, err := c.repo.GetMultipleDirectors(ctx, helpers.Map{"business_id": businessId})
	if err != nil && err != message.ErrDirectorNotFound {
		return err
	}
	var unapprovedDirectors int
	for _, director := range existingDirectors {
		if director.Status != constants.DirectorStatusApproved.String() {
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
		dirInfo.Status = string(constants.KYBDecisionApproved)
		decision := models.DecisionData{
			Decision:    string(constants.KYBDecisionApproved),
			SubmittedAt: time.Now().UTC(),
			SubmittedBy: "meta map",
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
