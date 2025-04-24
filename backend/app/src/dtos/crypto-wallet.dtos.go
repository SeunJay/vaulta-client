package dtos

import (
	"time"

	"github.com/google/uuid"

	"github.com/Vaulta-Inc/go-internals/common/constants"
	"github.com/Vaulta-Inc/go-internals/models"
)

type (
	CreateCryptoWalletDto struct {
		Token   constants.Currency `json:"token" validate:"required,is_enum"`
		Network constants.Network  `json:"network" validate:"required,is_enum"`
	}

	Balance struct {
		Total        float64 `json:"total"`
		Balance      float64 `json:"balance"`
		LockedAmount float64 `json:"lockedAmount"`
		Available    float64 `json:"available"`
		Pending      float64 `json:"pending"`
	}

	CryptoWalletResponseDto struct {
		Id                uuid.UUID  `json:"id"`
		BusinessId        uuid.UUID  `json:"business_id"`
		ProviderReference string     `json:"provider_reference"`
		AssetId           string     `json:"asset_id"`
		Provider          string     `json:"provider"`
		WalletAddress     string     `json:"wallet_address"`
		LegacyAddress     *string    `json:"legacy_address,omitempty"`
		DisplayName       string     `json:"display_name"`
		DisplaySymbol     string     `json:"display_symbol"`
		Network           string     `json:"network"`
		Status            string     `json:"status"`
		Balance           Balance    `json:"balance"`
		CreatedAt         time.Time  `json:"created_at" `
		UpdatedAt         *time.Time `json:"updated_at"`
	}

	CryptoWalletsResponseDto struct {
		CryptoWallets []*CryptoWalletResponseDto `json:"crypto_wallets"`
		PageInfo      models.PagingInfo          `json:"paging"`
	}
)
