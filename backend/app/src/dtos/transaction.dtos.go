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

	ApiTransactionDto struct {
		Id                   uuid.UUID                    `json:"id"`
		BusinessId           uuid.UUID                    `json:"business_id"`
		Source               constants.TransactionSource  `json:"source"`
		Destination          *constants.TransactionSource `json:"destination"`
		Reference            string                       `json:"reference"`
		Mode                 string                       `json:"mode"`
		TransactionType      string                       `json:"transaction_type"`
		Status               string                       `json:"status"`
		FromAmount           models.BigFloat              `json:"from_amount"`
		FromCurrency         string                       `json:"from_currency"`
		FromCurrencyHasMinor bool                         `json:"from_currency_has_minor"`
		FromNetwork          *string                      `json:"from_network,omitempty"`
		ToAmount             models.BigFloat              `json:"to_amount"`
		ToCurrency           string                       `json:"to_currency"`
		ToCurrencyHasMinor   bool                         `json:"to_currency_has_minor"`
		ToNetwork            *string                      `json:"to_network,omitempty"`
		Fee                  float64                      `json:"fee,omitempty"`
		FeeCurrency          string                       `json:"fee_currency"`
		FeeCurrencyHasMinor  bool                         `json:"fee_currency_has_minor"`
		Narration            *string                      `json:"narration,omitempty"`
		CreatedAt            time.Time                    `json:"created_at"`
		UpdatedAt            *time.Time                   `json:"updated_at,omitempty"`
		CompletedAt          *time.Time                   `json:"completed_at,omitempty"`
		FailureReason        *string                      `json:"failure_reason,omitempty"`
		FromAddress          *string                      `json:"from_address,omitempty"`
		ToAddress            *string                      `json:"to_address,omitempty"`
		HashUrl              *string                      `json:"hash_url,omitempty"`
		InvoiceUrl           *string                      `json:"invoice_url,omitempty"`
		History              []*models.ChangeHistory      `json:"history"`
	}

	ApiTransactionsDtoResponse struct {
		Transactions []*ApiTransactionDto `json:"transactions"`
		PageInfo     models.PagingInfo    `json:"paging"`
	}
)

func ParseToApiTransactionDto(appEnv string, input *models.Transaction, invoiceUrl *string) *ApiTransactionDto {
	var txnHashUrl *string
	if input.FromNetwork != nil {
		txnHashUrl = models.BuildBlockChainExplorerURL(appEnv, input.TxnHash, constants.Network(*input.FromNetwork))
	}
	return &ApiTransactionDto{
		Id:                   input.Id,
		BusinessId:           input.BusinessId,
		Source:               input.Source,
		Destination:          input.Destination,
		Reference:            input.Reference,
		Mode:                 input.Mode,
		TransactionType:      constants.TransactionType(input.TransactionType).GetMappedString(),
		Status:               input.Status,
		FromAmount:           input.FromAmount,
		FromCurrency:         input.FromCurrency,
		FromCurrencyHasMinor: constants.Currency(input.FromCurrency).HasMinor(),
		FromNetwork:          input.FromNetwork,
		ToAmount:             input.ToAmount,
		ToCurrency:           input.ToCurrency,
		ToCurrencyHasMinor:   constants.Currency(input.ToCurrency).HasMinor(),
		ToNetwork:            input.ToNetwork,
		Fee:                  input.Fee,
		FeeCurrency:          input.FeeCurrency,
		FeeCurrencyHasMinor:  constants.Currency(input.FeeCurrency).HasMinor(),
		Narration:            input.Narration,
		CreatedAt:            input.CreatedAt,
		UpdatedAt:            input.UpdatedAt,
		CompletedAt:          input.CompletedAt,
		FailureReason:        input.FailureReason,
		FromAddress:          input.FromAddress,
		ToAddress:            input.ToAddress,
		HashUrl:              txnHashUrl,
		InvoiceUrl:           invoiceUrl,
		History:              input.History,
	}
}

func ParseToApiTransactions(appEnv string, transactions []*models.Transaction) []*ApiTransactionDto {
	var transactionsDto []*ApiTransactionDto
	for _, transaction := range transactions {
		transactionsDto = append(transactionsDto, ParseToApiTransactionDto(appEnv, transaction, nil))
	}
	return transactionsDto
}
