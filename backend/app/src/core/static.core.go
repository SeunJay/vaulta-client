package core

import (
	"context"
	"fmt"
	"math/big"
	"strings"
	"time"

	"github.com/Vaulta-Inc/go-internals/common/constants"
	"github.com/Vaulta-Inc/go-internals/common/helpers"
	"github.com/Vaulta-Inc/go-internals/models"
	"github.com/google/uuid"

	"backend.app/src/common/constant"
	"backend.app/src/services/upload"
)

func (c *Core) generateReceipt(ctx context.Context, txn *models.Transaction, business *models.Business) (*models.AWSObjectUrl, error) {
	pkg := constant.PdfPackagePdFire.ToString() // this might later be dynamic
	pdf := c.pdfService[pkg]

	// build receipt content
	content := helpers.Map{
		"type":         helpers.FormatTransactionType(txn.TransactionType),
		"mode":         strings.Title(txn.Mode),
		"fromAmount":   helpers.FormatMoney(txn.FromCurrency, txn.FromAmount.Float, constants.Currency(txn.FromCurrency).HasMinor()),
		"toAmount":     helpers.FormatMoney(txn.ToCurrency, txn.ToAmount.Float, constants.Currency(txn.ToCurrency).HasMinor()),
		"fee":          helpers.FormatMoney(txn.FromCurrency, big.NewFloat(txn.Fee), constants.Currency(txn.FeeCurrency).HasMinor()),
		"narration":    txn.Narration,
		"reference":    txn.Reference,
		"fromCurrency": txn.FromCurrency,
		"toCurrency":   txn.ToCurrency,
		"status":       txn.Status,
		"startedAt":    helpers.FormatTime(txn.CreatedAt, constant.DefaultTimeZone),
		"completedAt":  helpers.FormatTime(*txn.CompletedAt, constant.DefaultTimeZone),
	}

	// get content based of txn type
	content = c.getTransactionContent(txn, content)
	// parse content
	str, err := pdf.ParseReceiptHtml(content, content["template"].(string))
	if err != nil {
		return nil, err
	}

	receipt, err := pdf.GeneratePDF(ctx, *str)
	if err != nil {
		return nil, err
	}

	formattedTimeZone := helpers.FormatTimeZone(constant.DefaultTimeZone)

	address := fmt.Sprintf("businesses/%s/transaction-receipts/%s-%s-%s", business.Slug, txn.Reference, formattedTimeZone, uuid.New().String())
	// upload receipt to aws
	return c.uploadReceipt(receipt, txn.Reference, address)

}

func (c *Core) getTransactionContent(txn *models.Transaction, content helpers.Map) helpers.Map {
	template := txn.TransactionType

	switch txn.TransactionType {
	case constants.TransactionTypeAccountFunding.ToString():
		content = c.getAccountFundingContentData(txn, content)
	case constants.TransactionTypeCryptoWalletFunding.ToString():
		content = c.getCryptoWalletFundingContentData(txn, content)
	case constants.TransactionTypeCurrencySwap.ToString(), constants.TransactionTypeBalanceInstantFX.ToString(), constants.TransactionTypeDepositInstantFX.ToString():
		content = c.getCurrencyFXContentData(txn, content)
	case constants.TransactionTypeAccountPayout.ToString():
		content = c.getAccountPayoutContentData(txn, content)
	case constants.TransactionTypeCryptoWalletPayout.ToString(), constants.TransactionTypeCryptoWalletToWallet.ToString():
		content = c.getCryptoWalletPayoutContentData(txn, content)
	default:
		template = "index"
	}
	content["template"] = template
	return content
}

func (c *Core) uploadReceipt(receipt []byte, reference, url string) (*models.AWSObjectUrl, error) {
	expires := time.Now().AddDate(0, 0, 30)
	fileInput := upload.FileInput{
		Content: receipt,
		Name:    fmt.Sprintf("transaction-receipt-%s.pdf", reference),
		Kind:    string(upload.AttachmentKindPDF),
		Size:    int64(1),
		URL:     url,
		Expires: &expires,
	}

	obj, err := c.uploadService.UploadFile(fileInput)
	if err != nil {
		return nil, err
	}
	return obj, nil
}

func (c *Core) clearReceiptCache(ctx context.Context, businessId uuid.UUID, reference string) error {
	formattedTimeZone := helpers.FormatTimeZone(constant.DefaultTimeZone)
	key := fmt.Sprintf("%s:%s:%s:%s", constants.RedisKeyTransactionReceipt, businessId.String(), reference, formattedTimeZone)

	return c.redisService.Delete(ctx, key)
}

func (c *Core) getAccountFundingContentData(txn *models.Transaction, content helpers.Map) helpers.Map {
	settled := helpers.SubtractBigFloat(txn.FromAmount.Float, big.NewFloat(txn.Fee))
	content["senderAccountName"] = txn.FromAccountName
	content["senderBank"] = txn.FromBankName
	content["senderAccountNumber"] = txn.FromAccountNumber
	content["receiverAccountName"] = txn.ToAccountName
	content["receiverAccountNumber"] = txn.ToAccountNumber
	content["receiverBank"] = txn.ToBankName
	content["type"] = "Account Funding"
	content["settledAmount"] = helpers.FormatMoney(txn.FromCurrency, settled, constants.Currency(txn.FromCurrency).HasMinor())

	return content
}

func (c *Core) getCryptoWalletFundingContentData(txn *models.Transaction, content helpers.Map) helpers.Map {
	settled := helpers.SubtractBigFloat(txn.FromAmount.Float, big.NewFloat(txn.Fee))
	content["fromWalletAddress"] = txn.FromAddress
	content["fromNetwork"] = txn.FromNetwork
	content["asset"] = txn.FromCurrency
	content["toWalletAddress"] = txn.ToAddress
	content["toNetwork"] = txn.ToAddress
	content["type"] = "Wallet Funding"
	content["settledAmount"] = helpers.FormatMoney(txn.FromCurrency, settled, constants.Currency(txn.FromCurrency).HasMinor())

	return content
}

func (c *Core) getCurrencyFXContentData(txn *models.Transaction, content helpers.Map) helpers.Map {
	// sender info
	if txn.FromAddress != nil {
		content["fromWalletAddress"] = txn.FromAddress
	}
	if txn.FromNetwork != nil {
		content["fromNetwork"] = txn.FromNetwork
		content["fromAsset"] = txn.FromCurrency
	}
	if txn.FromAccountName != nil {
		content["senderAccountName"] = txn.FromAccountName
	}
	if txn.FromAccountNumber != nil {
		content["senderAccountNumber"] = txn.FromAccountNumber
	}
	if txn.FromBankName != nil {
		content["senderBank"] = txn.FromBankName
	}

	// receiver info
	if txn.FromAddress != nil {
		content["toWalletAddress"] = txn.ToAddress
	}
	if txn.ToNetwork != nil {
		content["fromNetwork"] = txn.ToNetwork
		content["toAsset"] = txn.ToCurrency
	}
	if txn.ToAccountName != nil {
		content["receiverAccountName"] = txn.ToAccountName
	}

	if txn.ToAccountNumber != nil {
		content["receiverAccountNumber"] = txn.ToAccountNumber
	}

	if txn.ToBankName != nil {
		content["receiverBank"] = txn.ToBankName
	}
	if txn.TransactionType == constants.TransactionTypeCurrencySwap.ToString() {
		content["type"] = "Currency Swap"
	}

	if strings.Contains(txn.TransactionType, "instant-fx") {
		content["template"] = "instant-fx"
		content["type"] = "Instant FX"
	}
	if txn.Source == constants.TransactionSourceAccount {
		content["source"] = "Account"
	}
	if txn.Source == constants.TransactionSourceCryptoWallet {
		content["source"] = "Wallet"
	}
	if txn.Destination != nil && *txn.Destination == constants.TransactionSourceAccount {
		content["destination"] = "Account"
	}
	if txn.Destination != nil && *txn.Destination == constants.TransactionSourceCryptoWallet {
		content["destination"] = "Wallet"
	}
	if txn.Destination != nil && *txn.Destination == constants.TransactionDestinationExternalWallet {
		content["destination"] = "Wallet"
	}
	if txn.Destination != nil && *txn.Destination == constants.TransactionDestinationBeneficiary {
		content["destination"] = "Account"
	}

	content["exchangeRate"] = helpers.FormatMoney(*txn.RateCurrency, big.NewFloat(*txn.AgreedRate), constants.Currency(*txn.RateCurrency).HasMinor())

	return content
}

func (c *Core) getAccountPayoutContentData(txn *models.Transaction, content helpers.Map) helpers.Map {
	settled := helpers.SumBigFloat(txn.FromAmount.Float, big.NewFloat(txn.Fee))
	content["senderAccountName"] = txn.FromAccountName
	content["senderBank"] = txn.FromBankName
	content["type"] = "payout"
	content["senderAccountNumber"] = txn.FromAccountNumber
	content["receiverAccountName"] = txn.ToAccountName
	content["receiverAccountNumber"] = txn.ToAccountNumber
	content["receiverBank"] = txn.ToBankName
	content["totalAmount"] = helpers.FormatMoney(txn.FromCurrency, settled, constants.Currency(txn.FromCurrency).HasMinor())

	return content
}

func (c *Core) getCryptoWalletPayoutContentData(txn *models.Transaction, content helpers.Map) helpers.Map {
	settled := helpers.SubtractBigFloat(txn.FromAmount.Float, big.NewFloat(txn.Fee))
	content["fromWalletAddress"] = txn.FromAddress
	content["fromNetwork"] = txn.FromNetwork
	content["type"] = "payout"
	content["asset"] = txn.FromCurrency
	content["toWalletAddress"] = txn.ToAddress
	content["toNetwork"] = txn.ToAddress
	content["settledAmount"] = helpers.FormatMoney(txn.FromCurrency, settled, constants.Currency(txn.FromCurrency).HasMinor())

	return content
}
