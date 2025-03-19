package constants

type AuditAction string

const (
	// admin
	AuditActionAdminInvited            AuditAction = "admin.invited"
	AuditActionAdminInvitationAccepted AuditAction = "admin.invitation-accepted"
	AuditActionAdminLoginRequested     AuditAction = "admin.login-requested"
	AuditActionAdminLoggedIn           AuditAction = "admin.logged-in"
	// role
	AuditActionRoleCreated AuditAction = "role.created"
	AuditActionRoleUpdated AuditAction = "role.updated"
	AuditActionRoleDeleted AuditAction = "role.deleted"
)
