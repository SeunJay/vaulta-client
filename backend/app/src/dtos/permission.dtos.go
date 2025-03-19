package dtos

import "github.com/Vaulta-Inc/go-internals/common/constants"

type RolePermission struct {
	Name        string             `json:"name"`
	Permissions []*PermissionsData `json:"permissions"`
}
type PermissionsData struct {
	Slug        string `json:"slug"`
	Description string `json:"description"`
}

var PermissionsSlice = []*RolePermission{
	{
		Name: "roles",
		Permissions: []*PermissionsData{
			{
				Slug:        string(constants.PermissionRolesAll),
				Description: "has access to all roles functionalities",
			},
			{
				Slug:        string(constants.PermissionRolesRead),
				Description: "has access to read roles",
			},
			{
				Slug:        string(constants.PermissionRolesCreate),
				Description: "has access to create roles",
			},
			{
				Slug:        string(constants.PermissionRolesUpdate),
				Description: "has access to update roles",
			},
			{
				Slug:        string(constants.PermissionRolesDelete),
				Description: "has access to delete roles",
			},
		},
	},
}

func GetPermissionsMap() map[string]map[string]string {
	PermissionMap := make(map[string][]*PermissionsData)
	for _, permission := range PermissionsSlice {
		PermissionMap[permission.Name] = permission.Permissions
	}

	PermissionMapMap := make(map[string](map[string]string))

	for key, permSlice := range PermissionMap {
		PermissionMapMap[key] = make(map[string]string)
		for i := 0; i < len(permSlice); i++ {
			PermissionMapMap[key][permSlice[i].Slug] = permSlice[i].Description
		}
	}
	return PermissionMapMap
}
