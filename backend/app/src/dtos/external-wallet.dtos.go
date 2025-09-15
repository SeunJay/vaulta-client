package dtos

import (
	"github.com/Vaulta-Inc/go-internals/common/helpers"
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
		AssetId           *string    `json:"asset_id"`
		Provider          string     `json:"provider"`
		WalletName        string     `json:"wallet_name"`
		WalletAddress     string     `json:"wallet_address"`
		WalletTag         *string    `json:"wallet_tag,omitempty"` // for xrp wallets
		Currency          string     `json:"currency"`
		Network           string     `json:"network"`
		Description       *string    `json:"description,omitempty"`
		ComplianceStatus  *string    `json:"compliance_status,omitempty"` // we will need to do wallet address monitoring
		CompliancePartner *string    `json:"compliance_partner,omitempty"`
		Status            string     `json:"status"`
		CreatedAt         time.Time  `json:"created_at" `
		UpdatedAt         *time.Time `json:"updated_at"`
	}

	ExternalWalletsResponseDto struct {
		ExternalWallets []*ExternalWalletResponseDto `json:"external_wallets"`
		PageInfo        models.PagingInfo            `json:"paging"`
	}
)

func (ext *CreateExternalWalletDto) Validate() error {
	// validate wallet address
	return helpers.ValidateWalletAddress(ext.WalletAddress, ext.Token, ext.Network)
}
