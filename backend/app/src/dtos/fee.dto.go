package dtos

import (
	"github.com/google/uuid"

	"github.com/Vaulta-Inc/go-internals/common/constants"
)

type (
	TransferTypeDto string

	GetTransactionFeeDto struct {
		Currency        constants.Currency        `json:"currency" validate:"required,is_enum"`
		TransactionType constants.TransactionType `json:"transaction_type" validate:"required,is_enum"`
		Amount          float64                   `json:"amount" validate:"required" validate:"required,is_amount"`
	}

	GetCryptoTransferFeeDto struct {
		TransferType     string             `json:"transfer_type" validate:"required,oneof=wallet external"`
		WalletAddress    *string            `json:"wallet_address" validate:"required_if=TransferType wallet-to-wallet"`
		ExternalWalletId *uuid.UUID         `json:"external_wallet_id" validate:"required_if=TransferType wallet-to-external"`
		Token            constants.Currency `json:"token" validate:"required,is_enum"`
		Network          constants.Network  `json:"network" validate:"required,is_enum"`
		Amount           float64            `json:"amount" validate:"required"`
		Narration        string             `json:"narration" validate:"required"`
	}
)

const (
	TransferTypeDtoWalletToWallet         TransferTypeDto = "wallet-to-wallet"
	TransferTypeDtoWalletToExternalWallet TransferTypeDto = "wallet-to-external-wallet"
)

func (t TransferTypeDto) IsValid() bool {
	switch t {
	case TransferTypeDtoWalletToWallet,
		TransferTypeDtoWalletToExternalWallet:
		return true
	}
	return false
}
