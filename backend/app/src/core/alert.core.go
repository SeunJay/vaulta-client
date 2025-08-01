package core

import (
	"context"
	"fmt"
	"math/big"

	"github.com/Vaulta-Inc/go-internals/common/constants"
	"github.com/Vaulta-Inc/go-internals/common/helpers"
	"github.com/Vaulta-Inc/go-internals/integrations/banking"
	"github.com/Vaulta-Inc/go-internals/models"

	"backend.app/src/common/constant"
)

// sendAccountFundingSlackAlert sends a slack alert for account funding events
func (c *Core) sendAccountFundingSlackAlert(ctx context.Context, data *banking.AnchorPaymentEventData, provider string) error {
	// check if it exists in redis
	redisKey := fmt.Sprintf("%s:%s", constant.RedisKeyAccountFundingSlackAlert, data.Attributes.Payment.PaymentId)
	if c.redisService.KeyExists(ctx, redisKey) {
		c.log.Debug(">>>>> SKIPPING SLACK ALERT: %s", redisKey)
		return nil
	}

	amountFloat := big.NewFloat(data.Attributes.Payment.Amount)
	currency := data.Attributes.Payment.Currency
	amountString := helpers.FormatMoney(currency, amountFloat, constants.Currency(currency).HasMinor())

	sender := data.Attributes.Payment.CounterParty
	senderAccountName := sender.AccountName
	senderAccountNumber := sender.AccountNumber
	senderBankName := sender.Bank.Name
	receiver := data.Attributes.Payment.VirtualNuban

	receiverAccountName := receiver.AccountName
	receiverAccountNumber := receiver.AccountNumber

	// there has been an inflow of N200.00 from  account (Ibrahim Dada - 017873645 - GTB) into account (Jamiu Micheal - 09378732 - Stanbic IBTC), which is domiciled with anchor
	message := fmt.Sprintf("There has been an inflow of %s from account (%s - %s - %s) into account (%s - %s), which is domiciled with %s", amountString, senderAccountName, senderAccountNumber, senderBankName, receiverAccountName, receiverAccountNumber, provider)

	if err := c.slack.ReportEvent(message, c.Config.FinanceChannelId); err != nil {
		c.log.Debug(">>>>> ERROR SENDING SLACK MESSAGE: %v", err)
	}
	// save to redis
	d := helpers.GetDurationFromTimeString(string(constant.TokenTtlState))
	c.redisService.Set(ctx, redisKey, "1", d)
	return nil
}

// sendAccountFundingSlackAlert sends a slack alert for account funding events
func (c *Core) sendAccountPayoutSlackAlert(ctx context.Context, txn *models.Transaction, provider string) error {
	// check if it exists in redis
	redisKey := fmt.Sprintf("%s:%s", constant.RedisKeyAccountPayoutSlackAlert, txn.Reference)
	if c.redisService.KeyExists(ctx, redisKey) {
		c.log.Debug(">>>>> SKIPPING SLACK ALERT: %s", redisKey)
		return nil
	}

	amountFloat := txn.FromAmount.Float
	currency := txn.FromCurrency
	amountString := helpers.FormatMoney(currency, amountFloat, constants.Currency(currency).HasMinor())

	// sender details
	senderAccountName := txn.FromAccountName
	senderAccountNumber := txn.FromAccountNumber
	senderBankName := txn.FromBankName

	// receiver details
	receiverAccountName := txn.ToAccountName
	receiverAccountNumber := txn.ToAccountNumber
	receiverBankName := txn.ToBankName

	// there has been an outflow of N200.00 from account (Ibrahim Dada - 017873645 - GTB) to account (Jamiu Micheal - 09378732 - Stanbic IBTC), via anchor
	message := fmt.Sprintf("There has been an outflow of %s from account (%s - %s - %s) to account (%s - %s - %s), via %s", amountString, *senderAccountName, *senderAccountNumber, *senderBankName, *receiverAccountName, *receiverAccountNumber, *receiverBankName, provider)

	if err := c.slack.ReportEvent(message, c.Config.FinanceChannelId); err != nil {
		c.log.Debug(">>>>> ERROR SENDING SLACK MESSAGE: %v", err)
	}
	// save to redis
	d := helpers.GetDurationFromTimeString(string(constant.TokenTtl30m))
	c.redisService.Set(ctx, redisKey, "1", d)
	return nil
}

// sendAccountFundingSlackAlert sends a slack alert for account funding events
func (c *Core) sendAccountPayoutRequestSlackAlert(user *models.User, txn *models.Transaction, businessName string) error {
	amountFloat := txn.FromAmount.Float
	currency := txn.FromCurrency
	amountString := helpers.FormatMoney(currency, amountFloat, constants.Currency(currency).HasMinor())

	// sender details
	senderAccountName := txn.FromAccountName
	senderAccountNumber := txn.FromAccountNumber
	senderBankName := txn.FromBankName

	// receiver details
	receiverAccountName := txn.ToAccountName
	receiverAccountNumber := txn.ToAccountNumber
	receiverBankName := txn.ToBankName

	// Ajayi Wasiu (ajayi@abclimited.com) of ABC Limited has just requested for payment of N200.00 from account (Ibrahim Dada - 017873645 - GTB) to account (Jamiu Micheal - 09378732 - Stanbic IBTC)
	message := fmt.Sprintf("%s %s (%s) of %s  has just requested for payment of %s from account (%s - %s - %s) to account (%s - %s - %s)", user.FirstName, user.LastName, user.Email, businessName, amountString, *senderAccountName, *senderAccountNumber, *senderBankName, *receiverAccountName, *receiverAccountNumber, *receiverBankName)

	if err := c.slack.ReportEvent(message, c.Config.FinanceChannelId); err != nil {
		c.log.Debug(">>>>> ERROR SENDING SLACK MESSAGE: %v", err)
	}

	return nil
}

// sendAccountFundingSlackAlert sends a slack alert for account funding events
func (c *Core) sendCryptoPayoutRequestSlackAlert(user *models.User, txn *models.Transaction, businessName string) error {
	amountFloat := txn.FromAmount.Float
	currency := txn.FromCurrency
	amountString := helpers.FormatMoney(currency, amountFloat, constants.Currency(currency).HasMinor())

	// Ajayi Wasiu (ajayi@abclimited.com) of ABC Limited has just requested for payment of N200.00 from account (Ibrahim Dada - 017873645 - GTB) to account (Jamiu Micheal - 09378732 - Stanbic IBTC)
	message := fmt.Sprintf("%s %s (%s) of %s  has just requested for payment of %s from a %s wallet with address %s to an external %s wallet with address %s ", user.FirstName, user.LastName, user.Email, businessName, amountString, *txn.FromNetwork, *txn.FromAddress, *txn.ToNetwork, *txn.ToAddress)

	if err := c.slack.ReportEvent(message, c.Config.FinanceChannelId); err != nil {
		c.log.Debug(">>>>> ERROR SENDING SLACK MESSAGE: %v", err)
	}

	return nil
}
