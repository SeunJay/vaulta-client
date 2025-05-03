package dtos

import (
	"time"

	"github.com/google/uuid"

	"github.com/Vaulta-Inc/go-internals/common/constants"
	"github.com/Vaulta-Inc/go-internals/models"
)

type (
	CreateExternalWalletDto struct {
		Token         constants.Currency `json:"token" validate:"required,is_enum"`
		Network       constants.Network  `json:"network" validate:"required,is_enum"`
		WalletName    string             `json:"wallet_name" validate:"required"` // user-defined
		WalletAddress string             `json:"wallet_address" validate:"required"`
		WalletTag     *string            `json:"wallet_tag,omitempty"` // required for xrp based wallets
		Description   *string            `json:"description,omitempty"`
	}

	ExternalWalletResponseDto struct {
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

	ExternalWalletsResponseDto struct {
		CryptoWallets []*CryptoWalletResponseDto `json:"crypto_wallets"`
		PageInfo      models.PagingInfo          `json:"paging"`
	}
)
