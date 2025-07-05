package core

import (
	"context"
	"fmt"
	"math/big"

	"github.com/Vaulta-Inc/go-internals/common/constants"
	"github.com/Vaulta-Inc/go-internals/common/helpers"
	"github.com/Vaulta-Inc/go-internals/integrations/banking"
)

func (c *Core) sendAccountFundingSlackAlert(ctx context.Context, data *banking.PaymentEventData, provider string) error {
	c.log.Debug(">>> it got her ---- 2")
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

	return nil
}
