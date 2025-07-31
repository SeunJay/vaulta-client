package dtos

import (
	"time"

	"github.com/google/uuid"

	"github.com/Vaulta-Inc/go-internals/common/constants"
	"github.com/Vaulta-Inc/go-internals/models"
)

type (
	GetTransactionsAnalyticsDto struct {
		Currency constants.Currency `json:"currency" validate:"omitempty,is_enum"`
	}

	TransactionsAnalytics struct {
		TotalInflows         float64            `json:"total_inflows"`
		TotalOutflows        float64            `json:"total_outflows"`
		TotalFees            float64            `json:"total_fees"`
		NumberOfTransactions int64              `json:"number_of_transactions"`
		Currency             constants.Currency `json:"currency"`
	}

	TransactionsSum struct {
		TotalAmount int64 `json:"total_amount"`
		TotalFees   int64 `json:"total_fees"`
	}

	PaymentMode     string
	TransactionType string

	TransactionDto struct {
		Id                        uuid.UUID                    `json:"id"`
		BusinessId                uuid.UUID                    `json:"business_id"`
		Source                    constants.TransactionSource  `json:"source"`
		Destination               *constants.TransactionSource `json:"destination"`
		SystemRateId              *uuid.UUID                   `json:"system_rate_id,omitempty"`
		Reference                 string                       `json:"reference"`
		Channel                   string                       `json:"channel"`
		Mode                      string                       `json:"mode"`
		TransactionType           string                       `json:"transaction_type"`
		Status                    string                       `json:"status"`
		FromAmount                models.BigFloat              `json:"from_amount"`
		FromCurrency              string                       `json:"from_currency"`
		FromCurrencyHasMinor      bool                         `json:"from_currency_has_minor"`
		FromNetwork               *string                      `json:"from_network,omitempty"`
		ToAmount                  models.BigFloat              `json:"to_amount"`
		ToCurrency                string                       `json:"to_currency"`
		ToCurrencyHasMinor        bool                         `json:"to_currency_has_minor"`
		ToNetwork                 *string                      `json:"to_network,omitempty"`
		Fee                       float64                      `json:"fee,omitempty"`
		FeeCurrency               string                       `json:"fee_currency"`
		FeeCurrencyHasMinor       bool                         `json:"fee_currency_has_minor"`
		Narration                 *string                      `json:"narration,omitempty"`
		ToAccountType             *string                      `json:"account_type,omitempty"`
		ToAccountName             *string                      `json:"to_account_name,omitempty"`
		ToAccountNumber           *string                      `json:"to_account_number,omitempty"`
		ToBankName                *string                      `json:"to_bank_name,omitempty"`
		ToBankAddress             *string                      `json:"to_bank_address,omitempty"`
		ToCountryCode             *string                      `json:"to_country_code,omitempty"`
		ToCountryAccountType      *string                      `json:"to_country_account_type,omitempty"`
		ToCountryTransferCodeType *string                      `json:"to_country_transfer_code_type,omitempty"`
		ToCountryTransferCode     *string                      `json:"to_country_transfer_code,omitempty"`
		ToIntlTransferCodeType    *string                      `json:"to_intl_transfer_code_type,omitempty"`
		ToIntlTransferCode        *string                      `json:"to_intl_transfer_code,omitempty"`
		PaymentMethod             *string                      `json:"payment_method,omitempty"`
		RoutingNumber             *string                      `json:"routing_number,omitempty"`
		SwiftCode                 *string                      `json:"swift_code,omitempty"`
		BankCode                  *string                      `json:"bank_code,omitempty"`
		SortCode                  *string                      `json:"sort_code,omitempty"`
		FromAccountType           *string                      `json:"from_account_type,omitempty"`
		FromAccountName           *string                      `json:"from_account_name,omitempty"`
		FromAccountNumber         *string                      `json:"from_account_number,omitempty"`
		FromBankName              *string                      `json:"from_bank_name,omitempty"`
		FromBankAddress           *string                      `json:"from_bank_address,omitempty"`
		CurrentStage              *int                         `json:"current_stage,omitempty"`
		ExpiresAt                 *time.Time                   `json:"expires_at,omitempty"`
		CreatedAt                 time.Time                    `json:"created_at"`
		UpdatedAt                 *time.Time                   `json:"updated_at,omitempty"`
		CompletedAt               *time.Time                   `json:"completed_at,omitempty"`
		FailureReason             *string                      `json:"failure_reason,omitempty"`
		FromAddress               *string                      `json:"from_address,omitempty"`
		ToAddress                 *string                      `json:"to_address,omitempty"`
		HashUrl                   *string                      `json:"hash_url,omitempty"`
		ExchangeRate              *float64                     `json:"exchange_rate,omitempty"`
		ExchangeRateCurrency      *string                      `json:"exchange_rate_currency,omitempty"`
	}

	TransactionsDtoResponse struct {
		Transactions []*TransactionDto `json:"transactions"`
		PageInfo     models.PagingInfo `json:"pageInfo"`
	}
)
