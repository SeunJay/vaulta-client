package constant

type AuditAction string

const (
	// account
	AuditActionAccountCreated       AuditAction = "account.created"
	AuditActionAccountDetailCreated AuditAction = "account-detail.created"
	AuditActionPayoutCreated        AuditAction = "account.payout-created"

	// admin
	AuditActionAdminCreated            AuditAction = "admin.created"
	AuditActionAdminInvitationAccepted AuditAction = "admin.invitation-accepted"
	AuditActionAdminLoginRequested     AuditAction = "admin.login-requested"
	AuditActionAdminLoggedIn           AuditAction = "admin.logged-in"
	AuditAction2FAInitiated            AuditAction = "admin.2fa-initiated"
	AuditAction2FACompleted            AuditAction = "admin.2fa-completed"
	AuditAction2FAVerified             AuditAction = "admin.2fa-verified"
	AuditAction2FAReset                AuditAction = "admin.2fa-reset"

	// apik-key
	AuditActionApiKeyCreated AuditAction = "admin.api-key-created"
	AuditActionApiKeyUpdated AuditAction = "admin.api-key-updated"

	// business
	AuditActionBusinessCreated            AuditAction = "business.created"
	AuditActionBusinessInvitationResent   AuditAction = "business.invitation-resent"
	AuditActionBusinessUpdated            AuditAction = "business.updated"
	AuditActionCompanyInfoSubmitted       AuditAction = "business.company-information-submitted"
	AuditActionCompanyInfoReSubmitted     AuditAction = "business.company-information-re-submitted"
	AuditActionTxnProfileSubmitted        AuditAction = "business.transaction-profile-submitted"
	AuditActionTxnProfileReSubmitted      AuditAction = "business.transaction-profile-submitted"
	AuditActionEntityAddressSubmitted     AuditAction = "business.entity-address-submitted"
	AuditActionEntityAddressReSubmitted   AuditAction = "business.entity-address-re-submitted"
	AuditActionContactPersonSubmitted     AuditAction = "business.contact-person-submitted"
	AuditActionContactPersonReSubmitted   AuditAction = "business.contact-person-re-submitted"
	AuditActionCompanyInfoReviewed        AuditAction = "business.company-information-reviewed"
	AuditActionTransactionProfileReviewed AuditAction = "business.transaction-profile-reviewed"
	AuditActionEntityAddressReviewed      AuditAction = "business.entity-adderess-reviewed"
	AuditActionContactPersonInfoReviewed  AuditAction = "business.contact-person-reviewed"

	// approvals
	AuditActionApproveCompanyInfoTokenSent            AuditAction = "approval.company-info-token-sent"
	AuditActionApproveBiometricsInfoTokenSent         AuditAction = "approval.biometrics-info-token-sent"
	AuditActionCompanyInfoApproved                    AuditAction = "approval.company-info-approved"
	AuditActionBiometricsInfoApproved                 AuditAction = "approval.biometrics-info-approved"
	AuditActionApproveCompanyInfoApproved             AuditAction = "approval.company-info-approved"
	AuditActionApproveTransactionProfileTokenSent     AuditAction = "approval.transaction-profile-token-sent"
	AuditActionApproveTransactionProfileApproved      AuditAction = "approval.transaction-profile-approved"
	AuditActionApproveEntityAddressTokenSent          AuditAction = "approval.entity-address-token-sent"
	AuditActionApproveEntityAddressApproved           AuditAction = "approval.entity-address-approved"
	AuditActionApproveContactPersonTokenSent          AuditAction = "approval.contact-person-token-sent"
	AuditActionApproveContactPersonApproved           AuditAction = "approval.contact-person-approved"
	AuditActionTransactionProfileApproved             AuditAction = "approval.transaction-profile-approved"
	AuditActionEntityAddressApproved                  AuditAction = "approval.entity-address-approved"
	AuditActionContactPersonInfoApproved              AuditAction = "approval.contact-person-info-approved"
	AuditActionApproveBusinessInfoSignoffTokenSent    AuditAction = "approval.business-info-signoff-token-sent"
	AuditActionApproveDirectorsInfoSignoffTokenSent   AuditAction = "approval.directors-info-signoff-token-sent"
	AuditActionApproveDocumentsUploadSignoffTokenSent AuditAction = "approval.documents-upload-signoff-token-sent"
	AuditActionApproveActivateBusinessTokenSent       AuditAction = "approval.activate-business-token-sent"
	AuditActionApproveDocumentsUploadTokenSent        AuditAction = "approval.documents-upload-token-sent"

	AuditActionBusinessInfoSignedOff                      AuditAction = "approval.business-info-signed-off"
	AuditActionDirectorsInfoSignedOff                     AuditAction = "approval.directors-info-signed-off"
	AuditActionDocumentsUploadSignedOff                   AuditAction = "approval.documents-upload-signed-off"
	AuditActionApproveDirectorInfoTokenSent               AuditAction = "approval.director-info-token-sent"
	AuditActionApproveEntityWithSharesTokenSent           AuditAction = "approval.entity-with-shares-token-sent"
	AuditActionDirectorInfoApproved                       AuditAction = "approval.director-info-approved"
	AuditActionUploadDocumentApproved                     AuditAction = "approval.upload-document-approved"
	AuditActionEntityWithSharesApproved                   AuditAction = "approval.entity-with-shares-approved"
	AuditActionEntitiesWithSharesApproved                 AuditAction = "approval.entities-with-shares-approved"
	AuditActionApproveBiometricsVerificationLinkTokenSent AuditAction = "approval.biometrics-verification-link-token-sent"
	AuditActionConfirmBiometricsVerificationLinkConfirm   AuditAction = "approval.biometrics-verification-link-token-confirmed"
	AuditActionApproveDirectorsTokenSent                  AuditAction = "approval.directors-token-sent"
	AuditActionDirectorsApproved                          AuditAction = "approval.directors-approved"
	AuditActionBusinessActivated                          AuditAction = "approval.business-activated"

	// balance - internal ledger
	AuditActionBalanceCreated AuditAction = "balance.created"
	// beneficiary
	AuditActionBeneficiaryCreated AuditAction = "beneficiary.created"
	AuditActionBeneficiaryUpdated AuditAction = "beneficiary.updated"
	AuditActionBeneficiaryDeleted AuditAction = "beneficiary.deleted"
	// commission rep
	AuditActionCommissionRepCreated AuditAction = "commission-rep.created"
	AuditActionCommissionRepUpdated AuditAction = "commission-rep.updated"

	// crypto wallet
	AuditActionCryptoWalletCreated            AuditAction = "crypto-wallet.created"
	AuditActionCryptoWalletTransactionCreated AuditAction = "crypto-wallet-transaction.created"

	// directors
	AuditActionDirectorSubmitted   AuditAction = "director.director-info-submitted"
	AuditActionDirectorReSubmitted AuditAction = "director.director-info-re-submitted"
	AuditActionDirectorReviewed    AuditAction = "director.director-info-reviewed"
	AuditActionDirectorDeleted     AuditAction = "director.director-info-deleted"

	// entity with shares
	AuditActionEntityWithShareSubmitted   AuditAction = "entity.entity-info-submitted"
	AuditActionEntityWithShareReSubmitted AuditAction = "entity.entity-info-resubmitted"
	AuditActionEntityReviewed             AuditAction = "entity.entity-info-reviewed"
	AuditActionEntityWithSharesDeleted    AuditAction = "entity.entity-info-deleted"

	AuditActionDocumentUploaded   AuditAction = "document.uploaded"
	AuditActionReDocumentUploaded AuditAction = "document.re-uploaded"
	AuditActionDocumentReviewed   AuditAction = "document.document-reviewed"

	// commission
	AuditActionCommissionCreated AuditAction = "commission.created"
	AuditActionCommissionUpdated AuditAction = "commission.updated"

	AuditActionSendBiometricsVerification   AuditAction = "director.send-biometrics-verification"
	AuditActionReSendBiometricsVerification AuditAction = "director.resend-biometrics-verification"

	// external wallet
	AuditActionExternalWalletCreated AuditAction = "external-wallet.created"
	AuditActionExternalWalletUpdated AuditAction = "external-wallet.updated"

	// instant fx
	AuditActionInstantFXTransactionCreated AuditAction = "instant-fx-transaction.created"

	// role
	AuditActionRoleCreated AuditAction = "role.created"
	AuditActionRoleUpdated AuditAction = "role.updated"
	AuditActionRoleDeleted AuditAction = "role.deleted"
)
