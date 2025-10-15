package core

import (
	"context"
	"encoding/json"

	"backend.app/src/common/constant"
	"backend.app/src/dtos"
	"backend.app/src/model"
	"github.com/Vaulta-Inc/go-internals/models"
	"github.com/Vaulta-Inc/go-internals/response"

	"github.com/google/uuid"
)

// createLog creates an audit log for all actions
func (c *Core) createLog(ctx context.Context, action constant.AuditAction, objectRef string, logData any, actor *models.User, objectId uuid.UUID, source *models.AuditSource) error {
	data, err := json.Marshal(logData)
	if err != nil {
		return err
	}

	auditLog := model.AuditLog{
		ActorId:    actor.Id,
		BusinessId: actor.BusinessId,
		ActorRole:  actor.Role,
		Action:     string(action),
		ObjectRef:  objectRef,
		ObjectId:   objectId,
		LogData:    json.RawMessage(data),
		IpAddress:  source.IpAddress,
		Device:     source.Device,
	}

	_, err = c.repo.CreateAuditLog(ctx, &auditLog)
	return err
}

// GetAuditLogs gets all audit logs
func (c *Core) GetAuditLogs(ctx context.Context, user *models.User, query *models.APIPagingDto) *response.Response {
	result, err := c.repo.GetAllAuditLogs(ctx, user, query)
	if err != nil {
		return response.ServerError(err)
	}
	return response.Success(constant.AuditLogsSuccessfullyFetched, result)
}

// logUserInvited logs all user invited actions
func (c *Core) logUserInvited(ctx context.Context, newAdmin *models.User, data any, actor *models.User, objectId uuid.UUID, source *models.AuditSource) error {
	return c.createLog(ctx, constant.AuditActionAdminInvitationAccepted, "user", data, actor, objectId, source)
}

// logUserInvitationAccepted logs all user invitation accepted actions
func (c *Core) logUserInvitationAccepted(ctx context.Context, actor *models.User, objectId uuid.UUID, source *models.AuditSource) error {
	return c.createLog(ctx, constant.AuditActionAdminInvitationAccepted, "user", actor, actor, objectId, source)
}

// logUserLoginRequested logs all user login request actions
func (c *Core) logUserLoginRequested(ctx context.Context, actor *models.User, objectId uuid.UUID, source *models.AuditSource) error {
	return c.createLog(ctx, constant.AuditActionAdminLoginRequested, "user", actor, actor, objectId, source)
}

// logUserLoggedIn logs all user login actions
func (c *Core) logUserLoggedIn(ctx context.Context, actor *models.User, objectId uuid.UUID, source *models.AuditSource) error {
	return c.createLog(ctx, constant.AuditActionAdminLoggedIn, "user", actor, actor, objectId, source)
}

// logCompanyInformationReSubmitted logs all company information re-submitted actions
func (c *Core) logCompanyInformationSubmitted(ctx context.Context, actor *models.User, data *dtos.CompanyInformationDto, objectId uuid.UUID, source *models.AuditSource) error {
	return c.createLog(ctx, constant.AuditActionCompanyInfoReSubmitted, "business", data, actor, objectId, source)
}

// logCompanyInformationReSubmitted logs all company information re-submitted actions
func (c *Core) logCompanyInformationReSubmitted(ctx context.Context, actor *models.User, data *dtos.ReSubmitCompanyInformationDto, objectId uuid.UUID, source *models.AuditSource) error {
	return c.createLog(ctx, constant.AuditActionCompanyInfoReSubmitted, "business", data, actor, objectId, source)
}

// logCompanyTransactionProfileSubmitted logs all company transaction profile submitted actions
func (c *Core) logCompanyTransactionProfileSubmitted(ctx context.Context, actor *models.User, data *dtos.TransactionProfileDto, objectId uuid.UUID, source *models.AuditSource) error {
	return c.createLog(ctx, constant.AuditActionTxnProfileReSubmitted, "business", data, actor, objectId, source)
}

// logCompanyInformationReSubmitted logs all company information re-submitted actions
func (c *Core) logTransactionProfileReSubmitted(ctx context.Context, actor *models.User, data *dtos.ResubmitTransactionProfileDto, objectId uuid.UUID, source *models.AuditSource) error {
	return c.createLog(ctx, constant.AuditActionCompanyInfoReSubmitted, "business", data, actor, objectId, source)
}

// logEntityAddressSubmitted logs all entity address submitted actions
func (c *Core) logEntityAddressSubmitted(ctx context.Context, actor *models.User, data *dtos.EntityAddressDto, objectId uuid.UUID, source *models.AuditSource) error {
	return c.createLog(ctx, constant.AuditActionEntityAddressSubmitted, "business", data, actor, objectId, source)
}

// logEntityAddressReSubmitted logs all entity address re-submitted actions
func (c *Core) logEntityAddressReSubmitted(ctx context.Context, actor *models.User, data *dtos.ResubmitEntityAddressDto, objectId uuid.UUID, source *models.AuditSource) error {
	return c.createLog(ctx, constant.AuditActionEntityAddressReSubmitted, "business", data, actor, objectId, source)
}

// logContactPersonSubmitted logs all contact person submitted actions
func (c *Core) logContactPersonSubmitted(ctx context.Context, actor *models.User, data *dtos.ContactPersonInformationDto, objectId uuid.UUID, source *models.AuditSource) error {
	return c.createLog(ctx, constant.AuditActionEntityAddressSubmitted, "business", data, actor, objectId, source)
}

// logContactPersonReSubmitted logs all contact person re-submitted actions
func (c *Core) logContactPersonReSubmitted(ctx context.Context, actor *models.User, data *dtos.ResubmitContactPersonInformationDto, objectId uuid.UUID, source *models.AuditSource) error {
	return c.createLog(ctx, constant.AuditActionEntityAddressReSubmitted, "business", data, actor, objectId, source)
}

// logDirectorSubmitted logs all director submitted actions
func (c *Core) logDirectorSubmitted(ctx context.Context, actor *models.User, data *dtos.AddDirectorDto, objectId uuid.UUID, source *models.AuditSource) error {
	return c.createLog(ctx, constant.AuditActionDirectorSubmitted, "director", data, actor, objectId, source)
}

// logDirectorReSubmitted logs all director re-submitted actions
func (c *Core) logDirectorReSubmitted(ctx context.Context, actor *models.User, data *dtos.ReSubmitDirectorDto, objectId uuid.UUID, source *models.AuditSource) error {
	return c.createLog(ctx, constant.AuditActionDirectorReSubmitted, "director", data, actor, objectId, source)
}

// logDirectorDeleted logs all director deleted actions
func (c *Core) logDirectorDeleted(ctx context.Context, actor *models.User, objectId uuid.UUID, source *models.AuditSource) error {
	return c.createLog(ctx, constant.AuditActionDirectorDeleted, "director", nil, actor, objectId, source)
}

// logEntityWithSharesDeleted logs all entity with shares deleted actions
func (c *Core) logEntityWithSharesDeleted(ctx context.Context, actor *models.User, objectId uuid.UUID, source *models.AuditSource) error {
	return c.createLog(ctx, constant.AuditActionEntityWithSharesDeleted, "entity-with-shares", nil, actor, objectId, source)
}

// logDirectorSubmitted logs all entity with share submitted actions
func (c *Core) logEntityWithSharesSubmitted(ctx context.Context, actor *models.User, data *models.CreateEntityWithSharesDto, objectId uuid.UUID, source *models.AuditSource) error {
	return c.createLog(ctx, constant.AuditActionEntityWithShareSubmitted, "entity-with-shares", data, actor, objectId, source)
}

// logDirectorReSubmitted logs all entity with share re submitted actions
func (c *Core) logEntityWithSharesReSubmitted(ctx context.Context, actor *models.User, data *models.ReSubmitEntityWithSharesDto, objectId uuid.UUID, source *models.AuditSource) error {
	return c.createLog(ctx, constant.AuditActionEntityWithShareReSubmitted, "entity-with-shares", data, actor, objectId, source)
}

// logSendBiometricsVerification logs all send biometrics verification actions
func (c *Core) logSendBiometricsVerification(ctx context.Context, actor *models.User, data *dtos.SendBiometricVerificationDto, objectId uuid.UUID, source *models.AuditSource) error {
	return c.createLog(ctx, constant.AuditActionSendBiometricsVerification, "biometrics-user", data, actor, objectId, source)
}

// logSendBiometricsVerification logs all send biometrics verification actions
func (c *Core) logReSendBiometricsVerification(ctx context.Context, actor *models.User, data *dtos.ResendBiometricVerificationDto, objectId uuid.UUID, source *models.AuditSource) error {
	return c.createLog(ctx, constant.AuditActionSendBiometricsVerification, "biometrics-user", data, actor, objectId, source)
}

// logDocumentUploaded logs all document uploaded actions
func (c *Core) logDocumentUploaded(ctx context.Context, actor *models.User, objectId uuid.UUID, source *models.AuditSource) error {
	return c.createLog(ctx, constant.AuditActionDocumentUploaded, "document", nil, actor, objectId, source)
}

// logDocumentReUploaded logs all document re-uploaded actions
func (c *Core) logDocumentReUploaded(ctx context.Context, actor *models.User, objectId uuid.UUID, source *models.AuditSource) error {
	return c.createLog(ctx, constant.AuditActionReDocumentUploaded, "document", nil, actor, objectId, source)
}

// logCryptoWalletCreated logs all crypto wallet created actions
func (c *Core) logCryptoWalletCreated(ctx context.Context, actor *models.User, data any, objectId uuid.UUID, source *models.AuditSource) error {
	return c.createLog(ctx, constant.AuditActionCryptoWalletCreated, "crypto-wallet", data, actor, objectId, source)
}

// logCryptoWalletTransactionCreated logs all crypto wallet transaction created actions
func (c *Core) logCryptoWalletTransactionCreated(ctx context.Context, actor *models.User, data any, objectId uuid.UUID, source *models.AuditSource) error {
	return c.createLog(ctx, constant.AuditActionCryptoWalletTransactionCreated, "crypto-wallet", data, actor, objectId, source)
}

// logInstantFXTransactionCreated logs all instant fx transaction created actions
func (c *Core) logInstantFXTransactionCreated(ctx context.Context, actor *models.User, data any, objectId uuid.UUID, source *models.AuditSource) error {
	return c.createLog(ctx, constant.AuditActionInstantFXTransactionCreated, "instant-fx", data, actor, objectId, source)
}

// logAccountPayoutTransactionCreated logs all crypto wallet transaction created actions
func (c *Core) logAccountPayoutTransactionCreated(ctx context.Context, actor *models.User, data any, objectId uuid.UUID, source *models.AuditSource) error {
	return c.createLog(ctx, constant.AuditActionPayoutCreated, "account-payout", data, actor, objectId, source)
}

// logExternalWalletCreated logs all external wallet created actions
func (c *Core) logExternalWalletCreated(ctx context.Context, actor *models.User, data any, objectId uuid.UUID, source *models.AuditSource) error {
	return c.createLog(ctx, constant.AuditActionExternalWalletCreated, "external-wallet", data, actor, objectId, source)
}

// logExternalWalletUpdated logs all external wallet updated actions
func (c *Core) logExternalWalletUpdated(ctx context.Context, actor *models.User, data any, objectId uuid.UUID, source *models.AuditSource) error {
	return c.createLog(ctx, constant.AuditActionExternalWalletUpdated, "external-wallet", data, actor, objectId, source)
}

// logAccountCreated logs all account created actions
func (c *Core) logAccountCreated(ctx context.Context, actor *models.User, data interface{}, objectId uuid.UUID, source *models.AuditSource) error {
	return c.createLog(ctx, constant.AuditActionAccountCreated, "account", data, actor, objectId, source)
}

// logAccountDetailCreated logs all account detail created actions
func (c *Core) logAccountDetailCreated(ctx context.Context, actor *models.User, data interface{}, objectId uuid.UUID, source *models.AuditSource) error {
	return c.createLog(ctx, constant.AuditActionAccountDetailCreated, "account-detail", data, actor, objectId, source)
}

// logBalanceCreated logs all balance created actions
func (c *Core) logBalanceCreated(ctx context.Context, actor *models.User, data interface{}, objectId uuid.UUID, source *models.AuditSource) error {
	return c.createLog(ctx, constant.AuditActionBalanceCreated, "balance", data, actor, objectId, source)
}

// logBeneficiaryCreated logs all beneficiary created actions
func (c *Core) logBeneficiaryCreated(ctx context.Context, actor *models.User, data any, objectId uuid.UUID, source *models.AuditSource) error {
	return c.createLog(ctx, constant.AuditActionBeneficiaryCreated, "beneficiary", data, actor, objectId, source)
}

// logBeneficiaryUpdated logs all beneficiary updated actions
func (c *Core) logBeneficiaryUpdated(ctx context.Context, actor *models.User, data any, objectId uuid.UUID, source *models.AuditSource) error {
	return c.createLog(ctx, constant.AuditActionBeneficiaryUpdated, "beneficiary", data, actor, objectId, source)
}

// logBeneficiaryDeleted logs all beneficiary deleted actions
func (c *Core) logBeneficiaryDeleted(ctx context.Context, actor *models.User, data any, objectId uuid.UUID, source *models.AuditSource) error {
	return c.createLog(ctx, constant.AuditActionBeneficiaryDeleted, "beneficiary", data, actor, objectId, source)
}

// logUser2FAInitiated logs all user 2FA initiated actions
func (c *Core) logUser2FAInitiated(ctx context.Context, actor *models.User, objectId uuid.UUID, source *models.AuditSource) error {
	return c.createLog(ctx, constant.AuditAction2FAInitiated, "user", actor, actor, objectId, source)
}

// logUser2FACompleted logs all user 2FA completed actions
func (c *Core) logUser2FACompleted(ctx context.Context, actor *models.User, objectId uuid.UUID, source *models.AuditSource) error {
	return c.createLog(ctx, constant.AuditAction2FACompleted, "user", actor, actor, objectId, source)
}

// logUser2FAVerified logs all user 2FA verified actions
func (c *Core) logUser2FAVerified(ctx context.Context, actor *models.User, objectId uuid.UUID, source *models.AuditSource) error {
	return c.createLog(ctx, constant.AuditAction2FAVerified, "user", actor, actor, objectId, source)
}

// logUser2FAReset logs all user 2FA reset actions
func (c *Core) logUser2FAReset(ctx context.Context, actor *models.User, objectId uuid.UUID, source *models.AuditSource) error {
	return c.createLog(ctx, constant.AuditAction2FAReset, "user", actor, actor, objectId, source)
}

// logBusinessApiKeyCreated logs all business api key creatied actions
func (c *Core) logBusinessApiKeyCreated(ctx context.Context, actor *models.User, objectId uuid.UUID, source *models.AuditSource) error {
	return c.createLog(ctx, constant.AuditActionApiKeyCreated, "user", actor, actor, objectId, source)
}

// logBusinessApiKeyUpdate logs all business api key update actions
func (c *Core) logBusinessApiKeyUpdate(ctx context.Context, actor *models.User, objectId uuid.UUID, source *models.AuditSource) error {
	return c.createLog(ctx, constant.AuditActionApiKeyUpdated, "user", actor, actor, objectId, source)
}
