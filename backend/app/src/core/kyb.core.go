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

func getDecisionFromStatus(status constants.MetaMapStatus) string {
	metaMap := map[constants.MetaMapStatus]constants.KYBDecision{
		constants.MetaMapStatusRejected:     constants.KYBDecisionRejected,
		constants.MetaMapStatusVerified:     constants.KYBDecisionApproved,
		constants.MetaMapStatusReviewNeeded: constants.KYBDecisionReviewNeeded,
	}
	return metaMap[status].ToString()
}
