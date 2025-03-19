package dtos

import (
	"github.com/Vaulta-Inc/go-internals/common/constants"
)

type (
	CreateRoleDto struct {
		Name        string                 `json:"name" validate:"required,min=3,max=25"`
		Permissions []constants.Permission `json:"permissions" validate:"gt=0,dive,is_enum"`
	}

	UpdateRoleDto struct {
		Name        *string                `json:"name" validate:"omitempty,min=6,max=25"`
		Permissions []constants.Permission `json:"permissions" validate:"omitempty,dive,is_enum"`
	}
)
