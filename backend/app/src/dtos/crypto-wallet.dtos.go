package dtos

import "github.com/Vaulta-Inc/go-internals/common/constants"

type (
	CreateCryptoWalletDto struct {
		Token   constants.Currency `json:"token" validate:"required,is_enum"`
		Network constants.Network  `json:"network" validate:"required,is_enum"`
	}
)
