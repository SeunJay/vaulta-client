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

	TransferCryptoFundsDto struct {
		DestinationBusinessId *uuid.UUID         `json:"destination_business_id" validate:"required_without=ExternalWalletId,excluded_with=ExternalWalletId,omitempty,uuid"`
		ExternalWalletId      *uuid.UUID         `json:"external_wallet_id" validate:"required_without=DestinationBusinessId,excluded_with=DestinationBusinessId,omitempty"`
		Token                 constants.Currency `json:"token" validate:"required,is_enum"`
		Network               constants.Network  `json:"network" validate:"required,is_enum"`
		Amount                float64            `json:"amount" validate:"required"`
		Narration             string             `json:"narration" validate:"required"`
	}

	Balance struct {
		Total        models.BigFloat `json:"total"`
		Balance      models.BigFloat `json:"balance"`
		LockedAmount models.BigFloat `json:"lockedAmount"`
		Available    models.BigFloat `json:"available"`
		Pending      models.BigFloat `json:"pending"`
	}

	CryptoWalletResponseDto struct {
		Id                uuid.UUID  `json:"id"`
		BusinessId        uuid.UUID  `json:"business_id"`
		BalanceId         uuid.UUID  `json:"balance_id"`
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
