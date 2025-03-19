package core

import (
	"context"
	"encoding/json"

	"github.com/Vaulta-Inc/go-internals/common/constants"
	"github.com/Vaulta-Inc/go-internals/models"
	"github.com/Vaulta-Inc/go-internals/response"

	"github.com/google/uuid"
)

// createLog creates an audit log for all actions
func (c *Core) createLog(ctx context.Context, action constants.AuditAction, objectRef string, logData any, actor *models.User, objectId uuid.UUID, source *models.AuditSource) error {
	data, err := json.Marshal(logData)
	if err != nil {
		return err
	}

	auditLog := models.AuditLog{
		ActorId:   actor.Id,
		ActorRole: "super-admin",
		Action:    string(action),
		ObjectRef: objectRef,
		ObjectId:  objectId,
		LogData:   json.RawMessage(data),
		IpAddress: source.IpAddress,
		Device:    source.Device,
	}

	_, err = c.repo.CreateAuditLog(ctx, &auditLog)
	return err
}

// GetAuditLogs gets all audit logs
func (c *Core) GetAuditLogs(ctx context.Context, query *models.APIPagingDto) *response.Response {
	result, err := c.repo.GetAllAuditLogs(ctx, query)
	if err != nil {
		return response.ServerError(err)
	}
	return response.Success(constants.AuditLogsSuccessfullyFetched, result)
}

// logRoleCreated logs all role created actions
func (c *Core) logRoleCreated(ctx context.Context, role *models.Role, actor *models.User, objectId uuid.UUID, source *models.AuditSource) error {
	return c.createLog(ctx, constants.AuditActionRoleCreated, "role", role, actor, objectId, source)
}

// logRoleUpdated logs all role updated actions
func (c *Core) logRoleUpdated(ctx context.Context, role *models.Role, actor *models.User, objectId uuid.UUID, source *models.AuditSource) error {
	return c.createLog(ctx, constants.AuditActionRoleUpdated, "role", role, actor, objectId, source)
}

// logRoleUpdated logs all role updated actions
func (c *Core) logRoleDeleted(ctx context.Context, role *models.Role, actor *models.User, objectId uuid.UUID, source *models.AuditSource) error {
	return c.createLog(ctx, constants.AuditActionRoleDeleted, "role", role, actor, objectId, source)
}

// logUserInvited logs all user invited actions
func (c *Core) logUserInvited(ctx context.Context, newAdmin *models.User, actor *models.User, objectId uuid.UUID, source *models.AuditSource) error {
	return nil
}

// logUserInvitationAccepted logs all user invitation accepted actions
func (c *Core) logUserInvitationAccepted(ctx context.Context, actor *models.User, objectId uuid.UUID, source *models.AuditSource) error {
	return c.createLog(ctx, constants.AuditActionAdminInvitationAccepted, "admin", actor, actor, objectId, source)
}

// logUserLoginRequested logs all user login request actions
func (c *Core) logUserLoginRequested(ctx context.Context, actor *models.User, objectId uuid.UUID, source *models.AuditSource) error {
	return c.createLog(ctx, constants.AuditActionAdminLoginRequested, "admin", actor, actor, objectId, source)
}

// logUserLoggedIn logs all user login actions
func (c *Core) logUserLoggedIn(ctx context.Context, actor *models.User, objectId uuid.UUID, source *models.AuditSource) error {
	return c.createLog(ctx, constants.AuditActionAdminLoggedIn, "admin", actor, actor, objectId, source)
}
