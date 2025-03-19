package core

import (
	"context"

	"backend.app/src/common/message"
	"backend.app/src/dtos"
	"github.com/Vaulta-Inc/go-internals/common/constants"
	"github.com/Vaulta-Inc/go-internals/common/helpers"
	"github.com/Vaulta-Inc/go-internals/models"
	"github.com/Vaulta-Inc/go-internals/response"
	"github.com/google/uuid"
	"github.com/lib/pq"
)

// CreateRole creates a new role
func (c *Core) CreateRole(ctx context.Context, data *dtos.CreateRoleDto, user *models.User, source *models.AuditSource) *response.Response {
	// ensure slug is unique
	slug := helpers.ToSlug(data.Name)
	slugRole, err := c.repo.GetRole(ctx, helpers.Map{"slug": slug})
	if err != nil && err != message.ErrRoleNotFound {
		return response.ServerError(err)
	}

	if slugRole != nil {
		return response.BadRequest(message.ErrRoleWithSlugExists)
	}

	var permissions []string
	for i := 0; i < len(data.Permissions); i++ {
		permissions = append(permissions, string(data.Permissions[i]))
	}

	// create role object
	newRole := &models.Role{
		Name:        data.Name,
		Permissions: pq.StringArray(permissions),
		Slug:        slug,
	}
	role, err := c.repo.CreateRole(ctx, newRole)
	if err != nil {
		return response.ServerError(err)
	}

	// audit log
	if err = c.logRoleCreated(ctx, role, user, role.Id, source); err != nil {
		c.log.Debug(">>> logRoleCreated error >>>", err)
	}
	return response.Success(constants.RoleSuccessfullyCreated, role)
}

// GetPermissions gets all permissions
func (c *Core) GetPermissions() *response.Response {
	return response.Success(constants.PermissionsFetchedSuccessfully, models.PermissionsSlice)
}

// GetRoles gets all roles
func (c *Core) GetRoles(ctx context.Context, query *models.APIPagingDto) *response.Response {
	result, err := c.repo.GetAllRoles(ctx, query)
	if err != nil {
		return response.ServerError(err)
	}
	return response.Success(constants.RolesSuccessfullyFetched, result)
}

// GetSingleRole gets a single role by its id
func (c *Core) GetSingleRole(ctx context.Context, roleId uuid.UUID) *response.Response {
	role, err := c.repo.GetRole(ctx, helpers.Map{"id": roleId})
	if err != nil {
		return response.ServerError(err)
	}
	return response.Success(constants.RoleSuccessfullyFetched, role)
}

// UpdateRole updates an existing role
func (c *Core) UpdateRole(ctx context.Context, roleId uuid.UUID, user *models.User, source *models.AuditSource, data *dtos.UpdateRoleDto) *response.Response {
	role, err := c.repo.GetRole(ctx, helpers.Map{"id": roleId})
	if err != nil {
		return response.ServerError(err)
	}
	roleUpdate := &models.Role{}
	if data.Name != nil {
		// check slug
		slug := helpers.ToSlug(*data.Name)
		slugRole, err := c.repo.GetRole(ctx, helpers.Map{"slug": slug})
		if err != nil && err != message.ErrRoleNotFound {
			return response.ServerError(err)
		}
		if slugRole != nil {
			return response.BadRequest(message.ErrRoleWithSlugExists)
		}

		roleUpdate.Slug = slug
		roleUpdate.Name = *data.Name

		role.Name = *data.Name
		role.Slug = slug
	}
	var permissions []string
	if len(data.Permissions) > 0 {
		for i := 0; i < len(data.Permissions); i++ {
			permissions = helpers.RemoveDuplicates(append(permissions, string(data.Permissions[i])))
		}
		// ensure no duplicate permission
		roleUpdate.Permissions = pq.StringArray(permissions)
		role.Permissions = pq.StringArray(permissions)
	}

	if err = c.repo.UpdateRoleByID(ctx, role.Id, roleUpdate); err != nil {
		return response.ServerError(err)
	}
	// audit log
	if err = c.logRoleUpdated(ctx, role, user, role.Id, source); err != nil {
		c.log.Debug(">>> logRoleDeleted error >>>", err)
	}

	return response.Success(constants.RoleSuccessfullyUpdated, nil)
}

// DeleteRole deletes an existing role
func (c *Core) DeleteRole(ctx context.Context, roleId uuid.UUID, actor *models.User, source *models.AuditSource) *response.Response {
	// TODO !!! ensure role has no admin attached to it
	if err := c.repo.DeleteRole(ctx, &models.Role{Id: roleId}); err != nil {
		return response.ServerError(err)
	}
	// audit log
	if err := c.logRoleDeleted(ctx, nil, actor, roleId, source); err != nil {
		c.log.Debug(">>> logRoleDeleted error >>>", err)
	}
	return response.Success(constants.RoleSuccessfullyUpdated, nil)
}
