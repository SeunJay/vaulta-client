package dtos

import (
	"backend.app/src/common/constant"
	"backend.app/src/common/message"
	"github.com/Vaulta-Inc/go-internals/common/constants"
	"github.com/Vaulta-Inc/go-internals/models"
	"github.com/google/uuid"
	"math/big"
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
	FromCurrency     constants.Currency                 `json:"from_currency" validate:"required,is_enum"`
	ToCurrency       constants.Currency                 `json:"to_currency" validate:"required,is_enum"`
	ToNetwork        constants.Network                  `json:"to_network" validate:"required,is_enum"`
	Amount           float64                            `json:"amount" validate:"required,numeric"`         // min=5000
	Narration        string                             `json:"narration" validate:"required,min=3,max=50"` // purpose
	ExternalWalletId *uuid.UUID                         `json:"external_wallet_id" validate:"required,uuid"`
	TransferType     constant.TransferFundingSourceType `json:"transfer_type" validate:"required,is_enum"`
	ExchangeRateId   *uuid.UUID                         `json:"exchange_rate_id" validate:"omitempty,uuid"`
	TwoFACode        string                             `json:"two_fa_code" validate:"required,len=6"`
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

type InstantFXDto struct {
	Source                    constants.TransactionSource        `json:"source" validate:"required,is_enum"`
	SourceId                  uuid.UUID                          `json:"source_id" validate:"required"`
	Destination               constants.TransactionSource        `json:"destination" validate:"required,is_enum"`
	DestinationId             uuid.UUID                          `json:"destination_id" validate:"required"`
	FromAmount                float64                            `json:"from_amount" validate:"required,numeric"`
	FromCurrency              constants.Currency                 `json:"from_currency" validate:"required,is_enum"`
	FromNetwork               *constants.Network                 `json:"from_network" validate:"omitempty,is_enum"`
	ToCurrency                constants.Currency                 `json:"to_currency" validate:"required,is_enum"`
	ToNetwork                 *constants.Network                 `json:"to_network" validate:"omitempty,is_enum"`
	Narration                 string                             `json:"narration" validate:"required,min=3,max=50"` // purpose
	TransferFundingSourceType constant.TransferFundingSourceType `json:"transfer_funding_source_type" validate:"required,is_enum"`
	//ExchangeRateId            *uuid.UUID                         `json:"exchange_rate_id" validate:"omitempty,uuid"`
	TwoFACode string `json:"two_fa_code" validate:"required,len=6"`
}

type InstantFXEntityDto struct {
	Source      InstantFXEntityItemDto
	Destination InstantFXEntityItemDto
}

type InstantFXEntityItemDto struct {
	Id                uuid.UUID
	Source            constants.TransactionSource
	Currency          string
	Network           *string
	Balance           *models.Balance
	Provider          *constants.Provider
	AccountName       *string
	AccountNumber     *string
	BankName          *string
	BankAddress       *string
	WalletAddress     *string
	ProviderReference *string
	NarrationSlug     *string
	RoutingNumber     *string
	SwiftCode         *string
	BankCode          *string
	SortCode          *string
}

// TransferCalculation holds calculated transfer amounts and fees
type TransferCalculation struct {
	TotalEquivalentToAmount models.BigFloat
	AmountBigFloat          models.BigFloat
	TotalDeductibleAmount   models.BigFloat
	FeeConverted            *big.Float
	NetworkFeeConverted     *big.Float
	TotalFeeConverted       *big.Float
	Narration               string
	TrxDestination          constants.TransactionSource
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
		if err := c.FromCurrency.IsCryptoAndSupported(c.FromNetwork); err != nil {
			return err
		}
	}

	if c.Destination.ToString() == string(constants.TransactionSourceCryptoWallet) {
		if err := c.ToCurrency.IsCryptoAndSupported(c.ToNetwork); err != nil {
			return err
		}
	}
	return nil
}

func (fx *InstantFXDto) ValidateInstantFXDtoDto() error {
	if fx.FromCurrency == fx.ToCurrency {
		return message.ErrInvalidCurrency(fx.ToCurrency.ToString())
	}
	if fx.SourceId == fx.DestinationId || fx.Source == fx.Destination {
		return message.ErrSourceAndDestinationCannotBeTheSame
	}
	if err := fx.validateSourceAndDestinationCurrencyData(); err != nil {
		return err
	}
	return nil
}

func (fx *InstantFXDto) validateSourceAndDestinationCurrencyData() error {
	switch fx.Source {
	case constants.TransactionSourceCryptoWallet:
		if fx.FromNetwork == nil {
			return message.ErrAssetNetworkRequired
		}
		if err := fx.FromCurrency.IsCryptoAndSupported(fx.FromNetwork); err != nil {
			return err
		}
	case constants.TransactionSourceAccount:
		if err := fx.FromCurrency.IsFiatAndSupported(); err != nil {
			return err
		}
		fx.FromNetwork = nil // cleaning up unwanted data
	default:
		return message.ErrInvalidInstantFXSource(fx.Source.ToString())
	}
	switch fx.Destination {
	case constants.TransactionDestinationExternalWallet:
		if fx.ToNetwork == nil {
			return message.ErrAssetNetworkRequired
		}
		if err := fx.ToCurrency.IsCryptoAndSupported(fx.ToNetwork); err != nil {
			return err
		}
	case constants.TransactionDestinationBeneficiary:
		if err := fx.ToCurrency.IsFiatAndSupported(); err != nil {
			return err
		}
		fx.ToNetwork = nil // cleaning up unwanted data
	default:
		return message.ErrInvalidInstantFXDestination(fx.Destination.ToString())
	}
	return nil
}
