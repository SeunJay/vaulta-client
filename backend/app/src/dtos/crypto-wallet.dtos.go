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

	CryptoWalletToWalletTransferDto struct {
		WalletAddress string             `json:"wallet_address" validate:"required"`
		Token         constants.Currency `json:"token" validate:"required,is_enum"`
		Network       constants.Network  `json:"network" validate:"required,is_enum"`
		Amount        float64            `json:"amount" validate:"required"`
		Narration     string             `json:"narration" validate:"required"`
		TwoFACode     string             `json:"two_fa_code" validate:"required,len=6"`
	}

	CryptoWalletToExternalWalletTransferDto struct {
		ExternalWalletId uuid.UUID          `json:"external_wallet_id" validate:"required"`
		Token            constants.Currency `json:"token" validate:"required,is_enum"`
		Network          constants.Network  `json:"network" validate:"required,is_enum"`
		Amount           float64            `json:"amount" validate:"required"`
		Narration        string             `json:"narration" validate:"required"`
		TwoFACode        string             `json:"two_fa_code" validate:"required,len=6"`
	}

	CryptoWalletResponseDto struct {
		Id                uuid.UUID   `json:"id"`
		BusinessId        uuid.UUID   `json:"business_id"`
		BalanceId         uuid.UUID   `json:"balance_id"`
		ProviderReference string      `json:"provider_reference"`
		AssetId           string      `json:"asset_id"`
		Provider          string      `json:"provider"`
		WalletAddress     string      `json:"wallet_address"`
		LegacyAddress     *string     `json:"legacy_address,omitempty"`
		DisplayName       string      `json:"display_name"`
		DisplaySymbol     string      `json:"display_symbol"`
		Network           string      `json:"network"`
		Status            string      `json:"status"`
		Balance           *BalanceDto `json:"balance"`
		CreatedAt         time.Time   `json:"created_at" `
		UpdatedAt         *time.Time  `json:"updated_at"`
	}

	CryptoWalletsResponseDto struct {
		CryptoWallets []*CryptoWalletResponseDto `json:"crypto_wallets"`
		PageInfo      models.PagingInfo          `json:"paging"`
	}

	CryptoTransactionFeeResponseDto struct {
		Fee        float64            `json:"fee"`
		NetworkFee float64            `json:"network_fee"`
		Currency   constants.Currency `json:"currency"`
	}
)
