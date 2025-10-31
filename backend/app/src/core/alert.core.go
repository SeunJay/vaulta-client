package core

import (
	"context"
	"fmt"
	"math/big"
	"strings"

	"github.com/Vaulta-Inc/go-internals/common/constants"
	"github.com/Vaulta-Inc/go-internals/common/helpers"
	"github.com/Vaulta-Inc/go-internals/integrations/banking"
	"github.com/Vaulta-Inc/go-internals/models"

	"backend.app/src/common/constant"
)

// sendAccountFundingSlackAlert sends a slack alert for account funding events
func (c *Core) sendAccountFundingSlackAlert(ctx context.Context, data *banking.AccountFundingObject, provider string) error {
	// check if it exists in redis
	redisKey := fmt.Sprintf("%s:%s", constant.RedisKeyAccountFundingSlackAlert, data.ProviderReference)
	if c.redisService.KeyExists(ctx, redisKey) {
		c.log.Debug(">>>>> SKIPPING SLACK ALERT: %s", redisKey)
		return nil
	}

	amountFloat := big.NewFloat(data.Amount)
	currency := data.Currency
	amountString := helpers.FormatMoney(currency, amountFloat, constants.Currency(currency).HasMinor())

	senderAccountName := data.FromAccountName
	senderAccountNumber := data.FromAccountNumber
	senderBankName := data.FromBankName

	receiverAccountName := data.ToAccountName
	receiverAccountNumber := data.ToAccountNumber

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

	var (
		message, receiverMobileNumber string
		momoProvider                  constants.MomoProvider
	)

	if txn.MomoProvider != nil {
		momoProvider = *txn.MomoProvider
	}
	if txn.MobileNumber != nil {
		receiverMobileNumber = *txn.MobileNumber
	}

	switch *txn.PaymentMethod {
	case constants.PaymentMethodMobileMoney.IsString():
		// there has been an outflow of N200.00 from account (Ibrahim Dada - 017873645 - GTB) to account (Jamiu Micheal - 09378732 - Stanbic IBTC), via anchor
		message = fmt.Sprintf("There has been an outflow of %s from account (%s - %s - %s) to account (%s - %s - %s), via %s", amountString, *senderAccountName, *senderAccountNumber, *senderBankName, *receiverAccountName, receiverMobileNumber, momoProvider, provider)
	default:
		// there has been an outflow of N200.00 from account (Ibrahim Dada - 017873645 - GTB) to account (Jamiu Micheal - 09378732 - Stanbic IBTC), via anchor
		message = fmt.Sprintf("There has been an outflow of %s from account (%s - %s - %s) to account (%s - %s - %s), via %s", amountString, *senderAccountName, *senderAccountNumber, *senderBankName, *receiverAccountName, *receiverAccountNumber, *receiverBankName, provider)
	}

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
	var (
		receiverMobileNumber string
		momoProvider         constants.MomoProvider
	)

	if txn.MomoProvider != nil {
		momoProvider = *txn.MomoProvider
	}
	if txn.MobileNumber != nil {
		receiverMobileNumber = *txn.MobileNumber
	}

	var message string
	switch *txn.PaymentMethod {
	case constants.PaymentMethodMobileMoney.IsString():
		// Ajayi Wasiu (ajayi@abclimited.com) of ABC Limited has just requested for payment of N200.00 from account (Ibrahim Dada - 017873645 - GTB) to account (Jamiu Micheal - 09378732 - Stanbic IBTC)
		message = fmt.Sprintf("%s %s (%s) of %s  has just requested for payment of %s from account (%s - %s - %s) to account (%s - %s - %s)", user.FirstName, user.LastName, user.Email, businessName, amountString, *senderAccountName, *senderAccountNumber, *senderBankName, *receiverAccountName, receiverMobileNumber, strings.ToUpper(momoProvider.ToString()))
	default:
		// Ajayi Wasiu (ajayi@abclimited.com) of ABC Limited has just requested for payment of N200.00 from account (Ibrahim Dada - 017873645 - GTB) to account (Jamiu Micheal - 09378732 - Stanbic IBTC)
		message = fmt.Sprintf("%s %s (%s) of %s  has just requested for payment of %s from account (%s - %s - %s) to account (%s - %s - %s)", user.FirstName, user.LastName, user.Email, businessName, amountString, *senderAccountName, *senderAccountNumber, *senderBankName, *receiverAccountName, *receiverAccountNumber, *receiverBankName)
	}

	if err := c.slack.ReportEvent(message, c.Config.FinanceChannelId); err != nil {
		c.log.Debug(">>>>> ERROR SENDING SLACK MESSAGE: %v", err)
	}

	return nil
}

// sendAccountFundingSlackAlert sends a slack alert for account funding events
func (c *Core) sendDepositCreatedSlackAlert(user *models.User, txn *models.Transaction, businessName string) error {
	amountFloat := txn.FromAmount.Float
	currency := txn.FromCurrency
	amountString := helpers.FormatMoney(currency, amountFloat, constants.Currency(currency).HasMinor())

	// receiver details
	receiverAccountName := txn.ToAccountName
	receiverAccountNumber := txn.ToAccountNumber
	receiverBankName := txn.ToBankName
	var message string
	switch txn.Source {
	case constants.TransactionSourceAccount:
		// Ajayi Wasiu (ajayi@abclimited.com) of ABC Limited has just created a deposit of N200.00 for account  (Jamiu Micheal - 09378732 - Stanbic IBTC)
		message = fmt.Sprintf("%s %s (%s) of %s  has just created a deposit of %s for account (%s - %s - %s)", user.FirstName, user.LastName, user.Email, businessName, amountString, *receiverAccountName, *receiverAccountNumber, *receiverBankName)
	case constants.TransactionSourceCryptoWallet:
		// Ajayi Wasiu (ajayi@abclimited.com) of ABC Limited has just created a deposit of $200.00 for a USDC - TRC20 wallet with address 0xwu8wjw9d9...
		message = fmt.Sprintf("%s %s (%s) of %s  has just created a deposit of %s for  %s - %s wallet with address %s", user.FirstName, user.LastName, user.Email, businessName, amountString, txn.FromCurrency, *txn.ToNetwork, *txn.ToAddress)
	}

	if err := c.slack.ReportEvent(message, c.Config.FinanceChannelId); err != nil {
		c.log.Debug(">>>>> ERROR SENDING SLACK MESSAGE: %v", err)
	}

	return nil
}

// sendAccountFundingSlackAlert sends a slack alert for account funding events
func (c *Core) sendCurrencySwapSlackAlert(user *models.User, txn *models.Transaction, businessName string) error {
	amountFloat := txn.FromAmount.Float
	currency := txn.FromCurrency
	fromAmountString := helpers.FormatMoney(currency, amountFloat, constants.Currency(currency).HasMinor())

	toAmountFloat := txn.ToAmount.Float
	toCurrency := txn.ToCurrency
	toAmountString := helpers.FormatMoney(toCurrency, toAmountFloat, constants.Currency(toCurrency).HasMinor())

	// Ajayi Wasiu (ajayi@abclimited.com) of ABC Limited has just swapped N200.00 for $6.00.
	message := fmt.Sprintf("%s %s (%s) of %s  has just swapped %s for %s.", user.FirstName, user.LastName, user.Email, businessName, fromAmountString, toAmountString)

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

// sendCryptoToAccountSlackAlert sends a slack alert for crypto to accounts
func (c *Core) sendCryptoToAccountSlackAlert(ctx context.Context, txn *models.Transaction, businessName, provider string) error {
	// check if it exists in redis
	redisKey := fmt.Sprintf("%s:%s", constant.RedisKeyInstantFxSlackAlert, txn.Reference)
	if c.redisService.KeyExists(ctx, redisKey) {
		c.log.Debug(">>>>> SKIPPING SLACK ALERT: %s", redisKey)
		return nil
	}
	// from amount
	fromAmountFloat := txn.FromAmount.Float
	fromCurrency := txn.FromCurrency

	if txn.TransactionType == constants.TransactionTypeDepositInstantFX.ToString() {
		// fromAmount == txn.FromAmount - txn.Fee
		fromAmountFloat = helpers.SubtractBigFloat(fromAmountFloat, helpers.CreateNewBigFloat(txn.Fee))
	}

	fromAmountString := helpers.FormatMoney(fromCurrency, fromAmountFloat, constants.Currency(fromCurrency).HasMinor())

	// to amount
	toAmountFloat := txn.ToAmount.Float
	toCurrency := txn.ToCurrency
	toAmountString := helpers.FormatMoney(toCurrency, toAmountFloat, constants.Currency(toCurrency).HasMinor())

	// sender details
	walletAddress := txn.FromAddress
	fromNetwork := txn.FromNetwork

	// receiver details
	receiverAccountName := txn.ToAccountName
	receiverAccountNumber := txn.ToAccountNumber
	receiverBankName := txn.ToBankName

	// there has been an instant-fx payment of N200.00 to $6.00,  from wallet (Txftwewiowoqoqo - TRON ) owned by ABC NIG Limited to account (Jamiu Micheal - 09378732 - Stanbic IBTC), via anchor
	message := fmt.Sprintf("There has been an instant-fx payment of %s to %s, from wallet (%s - %s) owned by %s to account (%s - %s - %s), via %s", fromAmountString, toAmountString, *walletAddress, *fromNetwork, businessName, *receiverAccountName, *receiverAccountNumber, *receiverBankName, provider)

	if err := c.slack.ReportEvent(message, c.Config.FinanceChannelId); err != nil {
		c.log.Debug(">>>>> ERROR SENDING SLACK MESSAGE: %v", err)
	}

	// save to redis
	d := helpers.GetDurationFromTimeString(string(constant.TokenTtl30m))
	c.redisService.Set(ctx, redisKey, "1", d)

	return nil
}

// sendCryptoToCryptoSlackAlert sends a slack alert for crypto to crypto
func (c *Core) sendCryptoToCryptoSlackAlert(ctx context.Context, txn *models.Transaction, provider string) error {
	// check if it exists in redis
	redisKey := fmt.Sprintf("%s:%s", constant.RedisKeyCryptoToCryptoSlackAlert, txn.Reference)
	if c.redisService.KeyExists(ctx, redisKey) {
		c.log.Debug(">>>>> SKIPPING SLACK ALERT: %s", redisKey)
		return nil
	}

	// from wallet
	amountFloat := txn.ToAmount.Float
	currency := txn.ToCurrency
	fromAmountString := helpers.FormatMoney(currency, amountFloat, constants.Currency(currency).HasMinor())

	// sender details
	fromWalletAddress := *txn.FromAddress
	fromNetwork := *txn.FromNetwork

	// recipient details
	toWalletAddress := *txn.ToAddress
	toNetwork := *txn.ToNetwork

	// There has been an outflow of USDC2.5 from wallet (0xfewfweonsldknfdslnfedl - ERC20) to wallet (0xfewfweonsldknfdslnfedl - ERC20), via fireblocks
	message := fmt.Sprintf("There has been an outflow of %s from wallet (%s - %s) to wallet (%s - %s), via %s", fromAmountString, fromWalletAddress, fromNetwork, toWalletAddress, toNetwork, provider)

	if err := c.slack.ReportEvent(message, c.Config.FinanceChannelId); err != nil {
		c.log.Debug(">>>>> ERROR SENDING SLACK MESSAGE: %v", err)
	}

	// save to redis
	d := helpers.GetDurationFromTimeString(string(constant.TokenTtl30m))
	c.redisService.Set(ctx, redisKey, "1", d)

	return nil
}

// sendCryptoToCryptoSlackAlert sends a slack alert for crypto funding
func (c *Core) sendCryptoFundingSlackAlert(ctx context.Context, txn *models.Transaction, provider string) error {
	// check if it exists in redis
	redisKey := fmt.Sprintf("%s:%s", constant.RedisKeyCryptoFundingSlackAlert, txn.Reference)
	if c.redisService.KeyExists(ctx, redisKey) {
		c.log.Debug(">>>>> SKIPPING SLACK ALERT: %s", redisKey)
		return nil
	}

	amountFloat := txn.FromAmount.Float
	currency := txn.FromCurrency
	fromAmountString := helpers.FormatMoney(currency, amountFloat, constants.Currency(currency).HasMinor())

	// recipient details
	toWalletAddress := *txn.FromAddress
	toNetwork := *txn.FromNetwork

	// There has been an inflow of USDC20.5 to wallet (0xfewfweonslsFIlsdsdSXdslnfedl - ERC20), via fireblocks
	message := fmt.Sprintf("There has been an inflow of %s to wallet (%s - %s), via %s", fromAmountString, toWalletAddress, toNetwork, provider)

	if err := c.slack.ReportEvent(message, c.Config.FinanceChannelId); err != nil {
		c.log.Debug(">>>>> ERROR SENDING SLACK MESSAGE: %v", err)
	}

	// save to redis
	d := helpers.GetDurationFromTimeString(string(constant.TokenTtl30m))
	c.redisService.Set(ctx, redisKey, "1", d)

	return nil
}

// sendInstantFXRequestedSlackAlert sends a slack alert for instant fx request events
func (c *Core) sendInstantFXRequestedSlackAlert(user *models.User, business *models.Business, txn *models.Transaction) error {
	fromAmountFloat := txn.FromAmount.Float
	toAmountFloat := txn.ToAmount.Float
	fromCurrency := txn.FromCurrency
	toCurrency := txn.ToCurrency

	if txn.TransactionType == constants.TransactionTypeDepositInstantFX.ToString() {
		// fromAmount == txn.FromAmount - txn.Fee
		fromAmountFloat = helpers.SubtractBigFloat(fromAmountFloat, helpers.CreateNewBigFloat(txn.Fee))
	}

	fromAmountString := helpers.FormatMoney(fromCurrency, fromAmountFloat, constants.Currency(fromCurrency).HasMinor())
	toAmountString := helpers.FormatMoney(toCurrency, toAmountFloat, constants.Currency(toCurrency).HasMinor())

	transferOption := strings.Split(txn.TransactionType, "-")[0]

	var message string
	// construct the message
	if txn.Source == constants.TransactionSourceAccount && *txn.Destination == constants.TransactionDestinationExternalWallet {
		// Olawale OLADAPO has initiated an instant fx transaction from NGN 5,000 NGN 5,000 (AccountName: Tunde Dada,  AccountNumber: 001893238938, BankAccount: GTBank) to USDC 10 (Wallet Adddress; 0xu8wjw9d9... - Network: TRC20)
		senderAccountName := *txn.FromAccountName
		senderAccountNumber := *txn.FromAccountNumber
		senderBankName := *txn.FromBankName
		receiverWalletAddress := *txn.ToAddress
		receiverNetwork := *txn.ToNetwork

		// Olawale OLADAPO (olawale@usevaulta.com) with super-admin role has just requested an instant fx transaction of NGN 5,000 to 5 USDC, from account (AccountName: Tunde Dada,  AccountNumber: 001893238938, BankAccount: GTBank) to wallet details (Wallet Adddress; 0xu8wjw9d9... - Network: TRC20) for business (Olawale Global & Sons) with email - olawale@usevaulta.com
		action := fmt.Sprintf("requested an instant fx transaction from %s to %s, from account (%s - %s - %s) to wallet (%s - %s), via %s option,", fromAmountString, toAmountString, senderAccountName, senderAccountNumber, senderBankName, receiverWalletAddress, receiverNetwork, transferOption)
		message = fmt.Sprintf("%s", c.getUserEventDetails(user, business, action))
	}
	if txn.Source == constants.TransactionSourceCryptoWallet && *txn.Destination == constants.TransactionDestinationBeneficiary {
		// sender wallet details
		senderWalletAddress := *txn.FromAddress
		senderNetwork := *txn.FromNetwork

		// receiver details
		receiverAccountName := *txn.ToAccountName
		receiverAccountNumber := *txn.ToAccountNumber
		receiverBankName := *txn.ToBankName
		// Olawale OLADAPO (olawale@usevaulta.com) with super-admin role has just requested an instant fx transaction of USDC 10  to NGN 5,000, from Wallet Adddress; 0xu8wjw9d9... - Network: TRC20 to account (AccountName: Tunde Dada,  AccountNumber: 001893238938, BankAccount: GTBank), via deposit/balance option for business (Olawale Global & Sons) with email - olawale@usevaulta.com
		action := fmt.Sprintf("requested an instant fx transaction of %s to %s, from wallet (%s - %s) to account (%s - %s - %s), via %s option,", fromAmountString, toAmountString, senderWalletAddress, senderNetwork, receiverAccountName, receiverAccountNumber, receiverBankName, transferOption)
		message = fmt.Sprintf("%s", c.getUserEventDetails(user, business, action))
	}

	if err := c.slack.ReportEvent(message, c.Config.FinanceChannelId); err != nil {
		c.log.Debug(">>>>> ERROR SENDING SLACK MESSAGE: %v", err)
	}

	return nil
}
