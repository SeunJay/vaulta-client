package constants

type Permission string

const (
	PermissionRoot Permission = "*"
	// admin
	PermissionAdminAll    Permission = "admin.*"
	PermissionInviteAdmin Permission = "admin.invite"
	// users
	PermissionUsersAll Permission = "users.*"

	// roles
	PermissionRolesAll    Permission = "roles.*"
	PermissionRolesCreate Permission = "roles.create"
	PermissionRolesRead   Permission = "roles.read"
	PermissionRolesUpdate Permission = "roles.update"
	PermissionRolesDelete Permission = "roles.delete"
)

// validates permissions slug
func (p Permission) IsValid() bool {
	switch p {
	case
		PermissionInviteAdmin,
		PermissionAdminAll,
		PermissionUsersAll,
		PermissionRolesAll,
		PermissionRolesCreate,
		PermissionRolesRead,
		PermissionRolesUpdate,
		PermissionRolesDelete:
		return true
	}
	return false
}
