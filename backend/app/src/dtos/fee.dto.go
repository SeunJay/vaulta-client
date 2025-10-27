package dtos

import (
	"math/big"

	"github.com/google/uuid"

	"backend.app/src/common/constant"
	"backend.app/src/common/message"
	"github.com/Vaulta-Inc/go-internals/common/constants"
)

type (
	GetTransactionFeeDto struct {
		Currency        constants.Currency        `json:"currency" validate:"required,is_enum"`
		TransactionType constants.TransactionType `json:"transaction_type" validate:"required,is_enum"`
		Amount          float64                   `json:"amount" validate:"required,is_amount"`
		MomoProvider    constants.MomoProvider    `json:"momo_provider" validate:"required_if=PaymentMethod mobile-money,omitempty,is_enum"`
		Country         constants.Country         `json:"country" validate:"required_if=PaymentMethod mobile-money,omitempty,is_enum"`
		PaymentMethod   constants.PaymentMethod   `json:"payment_method" validate:"required,is_enum"`
	}

	GetCryptoTransferFeeDto struct {
		TransferType     string             `json:"transfer_type" validate:"required,oneof=wallet external wallet-to-wallet wallet-to-external"`
		WalletAddress    *string            `json:"wallet_address" validate:"required_if=TransferType wallet-to-wallet"`
		ExternalWalletId *uuid.UUID         `json:"external_wallet_id" validate:"required_if=TransferType wallet-to-external"`
		Token            constants.Currency `json:"token" validate:"required,is_enum"`
		Network          constants.Network  `json:"network" validate:"required,is_enum"`
		Amount           float64            `json:"amount" validate:"required"`
		Narration        string             `json:"narration" validate:"required"`
	}

	GetInstantFxFeeDto struct {
		FromCurrency constants.Currency  `json:"from_currency" validate:"required,is_enum"`
		FromNetwork  *constants.Network  `json:"from_network" validate:"omitempty,is_enum"`
		ToCurrency   constants.Currency  `json:"to_currency" validate:"required,is_enum"`
		ToNetwork    *constants.Network  `json:"to_network" validate:"omitempty,is_enum"`
		Amount       float64             `json:"amount"  validate:"required,is_amount"`
		SourceType   constant.SourceType `json:"source_type" validate:"required,is_enum"`
	}

	InstantFxFeeDto struct {
		FromAmount   float64            `json:"from_amount"`
		FromCurrency constants.Currency `json:"from_currency"`
		FeeAmount    float64            `json:"fee_amount"`
		FeeCurrency  constants.Currency `json:"fee_currency"`
	}

	FeeWithCurrency struct {
		Fee      *big.Float         `json:"fee"`
		Currency constants.Currency `json:"currency"`
	}

	CalculateFeesDto struct {
		Amount          float64
		Currency        constants.Currency
		TransactionType constants.TransactionType
		Provider        *constants.Provider
		MomoProvider    *constants.MomoProvider
		Country         *constants.Country
		PaymentMethod   *constants.PaymentMethod
	}
)

func (gi *GetInstantFxFeeDto) Validate() error {
	if err := gi.FromCurrency.IsCryptoAndSupported(gi.FromNetwork); err == nil {
		if gi.FromNetwork == nil {
			return message.ErrAssetNetworkRequired
		}
	}

	if err := gi.ToCurrency.IsCryptoAndSupported(gi.ToNetwork); err == nil {
		if gi.ToNetwork == nil {
			return message.ErrAssetNetworkRequired
		}
	}

	return nil
}
