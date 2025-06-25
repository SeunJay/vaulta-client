package dtos

import (
	"backend.app/src/common/message"
	"backend.app/src/common/constant"
	"github.com/Vaulta-Inc/go-internals/common/constants"
	"github.com/Vaulta-Inc/go-internals/models"
	"github.com/google/uuid"
)

type TransferDto struct {
	FromAmount   float64            `json:"from_amount" validate:"required,numeric"`
	FromCurrency constants.Currency `json:"from_currency" validate:"required,is_enum"`
	BalanceId    uuid.UUID          `json:"balance_id" validate:"required"`
}

type SinglePayOutDto struct {
	AccountId     uuid.UUID          `json:"account_id" validate:"required"`
	BeneficiaryId uuid.UUID          `json:"beneficiary_id" validate:"required"`
	Amount        float64            `json:"amount" validate:"required,numeric"`
	Currency      constants.Currency `json:"currency" validate:"required,is_enum"`
	Narration     string             `json:"narration" validate:"required,min=3,max=50"`
	TwoFACode     string             `json:"two_fa_code" validate:"required,len=6"`
}

type InstantFiatToCryptoTransferDto struct {
	FromCurrency     constants.Currency    `json:"from_currency" validate:"required,is_enum"`
	ToCurrency       constants.Currency    `json:"to_currency" validate:"required,is_enum"`
	ToNetwork        constants.Network     `json:"to_network" validate:"required,is_enum"`
	Amount           float64               `json:"amount" validate:"required,numeric"`         // min=5000
	Narration        string                `json:"narration" validate:"required,min=3,max=50"` // purpose
	ExternalWalletId *uuid.UUID            `json:"external_wallet_id" validate:"required,uuid"`
	TransferType     constant.TransferType `json:"transfer_type" validate:"required,is_enum"`
	ExchangeRateId   uuid.UUID             `json:"exchange_rate_id" validate:"required,uuid"`
	TwoFACode        string                `json:"two_fa_code" validate:"required,len=6"`
}

type CurrencySwapDto struct {
	Source       constants.TransactionSource `json:"source" validate:"required,is_enum"`
	SourceId     uuid.UUID                   `json:"source_id" validate:"required"`
	FromAmount   float64                     `json:"from_amount" validate:"required,numeric"`
	FromCurrency constants.Currency          `json:"from_currency" validate:"required,is_enum"`
	FromNetwork  *constants.Network          `json:"from_network" validate:"omitempty,is_enum"`

	Destination   constants.TransactionSource `json:"destination" validate:"required,is_enum"`
	DestinationId uuid.UUID                   `json:"destination_id" validate:"required"`
	ToNetwork     *constants.Network          `json:"to_network" validate:"omitempty,is_enum"`
	ToCurrency    constants.Currency          `json:"to_currency" validate:"required,is_enum"`

	Narration string `json:"narration" validate:"omitempty,min=3,max=50"`
	TwoFACode string `json:"two_fa_code" validate:"required,len=6"`
}

type SwapEntity struct {
	Id            uuid.UUID
	Source        constants.TransactionSource
	Currency      string
	Network       *string
	Balance       *models.Balance
	AccountName   *string
	AccountNumber *string
	BankName      *string
	BankAddress   *string
}

func (c CurrencySwapDto) ValidateCurrencySwapDto() error {
	if c.FromCurrency == c.ToCurrency {
		return message.ErrInvalidCurrency(c.ToCurrency.ToString())
	}
	if c.SourceId == c.DestinationId {
		return message.ErrSourceAndDestinationCannotBeTheSame
	}

	if (c.Source.ToString() == string(constants.TransactionSourceCryptoWallet) && c.FromNetwork == nil) || c.Destination.ToString() == string(constants.TransactionSourceCryptoWallet) && c.ToNetwork == nil {
		return message.ErrAssetNetworkRequired
	}

	if c.Source.ToString() == string(constants.TransactionSourceCryptoWallet) {
		if err := c.FromCurrency.IsCryptoAndSupported(*c.FromNetwork); err != nil {
			return err
		}
	}

	if c.Destination.ToString() == string(constants.TransactionSourceCryptoWallet) {
		if err := c.ToCurrency.IsCryptoAndSupported(*c.ToNetwork); err != nil {
			return err
		}
	}
	return nil
}
