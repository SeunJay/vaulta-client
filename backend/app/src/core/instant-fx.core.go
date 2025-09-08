package core

import (
	"context"
	"errors"
	"fmt"
	"math/big"
	"time"

	"github.com/google/uuid"

	"backend.app/src/common/constant"
	"backend.app/src/common/message"
	"backend.app/src/dtos"
	"github.com/Vaulta-Inc/go-internals/common/constants"
	"github.com/Vaulta-Inc/go-internals/common/helpers"
	"github.com/Vaulta-Inc/go-internals/common/helpers/service"
	"github.com/Vaulta-Inc/go-internals/models"
	"github.com/Vaulta-Inc/go-internals/response"
)

// InitiateInstantFX initiates a new instant fx transfer
func (c *Core) InitiateInstantFX(ctx context.Context, data *dtos.InstantFXDto, user *models.User, source *models.AuditSource) *response.Response {
	// verify 2fa first
	verify2FAResult := c.Verify2FA(ctx, user, &dtos.Confirm2FADto{Code: data.TwoFACode}, source)
	if verify2FAResult.Error != nil {
		c.log.Debug("verify 2fa failed: %v", verify2FAResult.Error)
		return verify2FAResult
	}

	// check if business id exists on record
	sourceBusiness, err := c.repo.GetBusiness(ctx, helpers.Map{"id": user.BusinessId})
	if err != nil {
		return response.ServerError(err)
	}
	// confirm that source business has been activated
	if sourceBusiness.Status != constants.BusinessStatusActive.ToString() {
		return response.BadRequest(message.ErrBusinessNotActive)
	}

	// get instant FX entity
	instantFXEntity, err := c.getInstantFXEntity(ctx, data, user)
	if err != nil {
		c.log.Debug("get instant fx entity failed: %v", err)
		return response.ServerError(err)
	}

	// check if there's an existing instant fx transaction with awaiting deposit status with same amount
	if instantFXEntity.TransactionType == constants.TransactionTypeDepositInstantFX {
		amount := models.BigFloat{Float: instantFXEntity.FromAmount}
		existingTxn, err := c.repo.GetTransaction(ctx, helpers.Map{"source_id": instantFXEntity.Source.Id, "from_amount": amount, "status": constants.TransactionStatusAwaitingDeposit})
		if err != nil && !errors.Is(err, message.ErrTransactionNotFound) {
			return response.ServerError(err)
		}
		if existingTxn != nil {
			return response.BadRequest(message.ErrPendingTransactionWithSameAmountAwaitingDeposit)
		}
	}

	// check that exchange rate has not expired. we will be using this to determine the lifespan of the new transaction
	filters := helpers.Map{"from_currency": instantFXEntity.Source.Currency, "to_currency": instantFXEntity.Destination.Currency}
	/*// if exchange_rate was passed, use it
	if data.ExchangeRateId != nil && *data.ExchangeRateId != uuid.Nil {
		filters["id"] = *data.ExchangeRateId
	}*/
	rate, err := c.repo.GetLatestExchangeRate(ctx, filters)
	if err != nil {
		return response.ServerError(err)
	}

	//TODO: re-enable this when conversation on exchange rate lock is concluded
	// confirm that the exchange rate is still valid for the next 5 minutes - we're taking into account time to receive webhook notification
	//if rate.ExpiresAt == nil || (rate.ExpiresAt != nil && rate.ExpiresAt.Sub(time.Now().UTC()) < 5*time.Minute) {
	//	c.log.Debug("cannot use an exchange rate that will soon expire")
	//	return response.ServerError(message.ErrExchangeRateExpired)
	//}

	// process transfer based on the source type
	transaction, err := c.processSourceTransfer(ctx, rate, instantFXEntity)
	if err != nil {
		c.log.Error("error processing source transfer: %v", err)
		return response.ServerError(err)
	}

	// add to audit log
	if err = c.logInstantFXTransactionCreated(ctx, user, instantFXEntity, transaction.Id, source); err != nil {
		c.log.Debug("error adding instant fx transaction to audit log: %v", err)
	}

	// send slack alert
	if err = c.sendInstantFXRequestedSlackAlert(user, sourceBusiness, transaction); err != nil {
		c.log.Debug("error sending slack alert for instant fx transaction request: %v", err)
	}
	return response.Success(constants.InstantFXTransactionSuccessfullyRequested, transaction)
}

// processSourceTransfer handles transfers from the account source
func (c *Core) processSourceTransfer(ctx context.Context, rate *models.SystemRate, instantFXEntity *dtos.InstantFXEntityDto) (*models.Transaction, error) {
	// calculate transfer amounts and fees
	calc, err := c.calculateTransferAmounts(ctx, rate, instantFXEntity)
	if err != nil {
		c.log.Error("failed to calculateTransferAmounts: %v", err)
		return nil, err
	}

	err = c.validateSourceBalances(ctx, instantFXEntity, calc.TotalDeductibleAmount)
	if err != nil {
		c.log.Debug("validateSourceBalances failed: %v", err)
		return nil, err
	}

	// process account source transfer through the approval flow
	transaction, err := c.buildBaseTransactionData(rate, instantFXEntity, calc)
	if err != nil {
		c.log.Error("failed to buildBaseTransactionData: %v", err)
		return nil, err
	}

	// create transaction
	transaction, err = c.repo.CreateTransaction(ctx, transaction)
	if err != nil {
		c.log.Error("error creating transaction: %v", err)
		return nil, err
	}

	// if it is from balance, we debit balance to lien
	if instantFXEntity.TransactionType == constants.TransactionTypeBalanceInstantFX {
		// debit account balance to lien
		if _, err = c.DebitBalanceToLien(ctx, instantFXEntity.Source.Balance.Id, transaction, calc.TotalDeductibleAmount); err != nil {
			c.log.Error("debit balance to lien error: %v", err)
			return nil, err
		}
	}

	return transaction, nil
}

// validateSourceBalances validates required balances for account source transfers
func (c *Core) validateSourceBalances(ctx context.Context, instantFXEntity *dtos.InstantFXEntityDto, amount models.BigFloat) error {
	// validate source balance if using balance funding
	if instantFXEntity.TransactionType != constants.TransactionTypeBalanceInstantFX {
		return nil // we're not validating transaction types other than balance-instant-fx
	}

	sourceBalance, err := c.findAndVerifyBalance(ctx, instantFXEntity.Source.Balance.Id, 10)
	if err != nil {
		c.log.Error("failed to find and verify balance: ", err)
		return err
	}

	if sourceBalance.AvailableBalance.Float.Cmp(amount.Float) == -1 {
		c.log.Debug("insufficient source account balance ==> %s \t requested amount: %s", sourceBalance.AvailableBalance.String(), amount.String())
		return message.ErrInsufficientBalance
	}

	return nil
}

// buildBaseTransactionData builds the base transaction object
func (c *Core) buildBaseTransactionData(rate *models.SystemRate, instantFXEntity *dtos.InstantFXEntityDto, calc *dtos.TransferCalculation) (*models.Transaction, error) {
	externalTrxRef := helpers.GenerateTransactionReference(8, instantFXEntity.TransactionType.GetTag())

	// setting the expiry time of the transaction
	transactionExpiresAt := func(lockDuration *string) *time.Time {
		if lockDuration != nil {
			duration, err := time.ParseDuration(*rate.LockDuration)
			if err != nil {
				c.log.Debug("unable to parse system rate lock duration: %v", err)
				return nil
			}
			// add the duration to the current time
			return helpers.PointerTime(time.Now().UTC().Add(duration))
		}
		return nil
	}

	return &models.Transaction{
		Id:                        uuid.New(),
		BusinessId:                instantFXEntity.BusinessId,
		SourceId:                  instantFXEntity.Source.Id,
		Source:                    instantFXEntity.Source.Source,
		Destination:               &calc.TrxDestination,
		DestinationId:             &instantFXEntity.Destination.Id,
		SystemRateId:              &rate.Id,
		Reference:                 externalTrxRef,
		Channel:                   constants.TransactionChannelApp.ToString(),
		Mode:                      constants.TransactionModeDebit.ToString(),
		TransactionType:           instantFXEntity.TransactionType.ToString(),
		Status:                    constants.TransactionStatusPendingApproval.ToString(),
		FromAmount:                calc.AmountBigFloat,
		FromCurrency:              instantFXEntity.Source.Currency,
		FromNetwork:               instantFXEntity.Source.Network,
		ToAmount:                  calc.TotalEquivalentToAmount,
		ToCurrency:                instantFXEntity.Destination.Currency,
		ToNetwork:                 instantFXEntity.Destination.Network,
		Fee:                       helpers.ConvertBigFloatToFloat64(calc.TotalFeeConverted),
		FeeBreakdown:              models.FeeBreakdownData{Data: calc.FeeBreakdown},
		FeeCurrency:               instantFXEntity.FromCurrency.ToString(),
		Narration:                 &calc.Narration,
		ToAccountType:             instantFXEntity.Destination.AccountType,
		ToAccountName:             instantFXEntity.Destination.AccountName,
		ToAccountNumber:           instantFXEntity.Destination.AccountNumber,
		ToBankName:                instantFXEntity.Destination.BankName,
		ToBankAddress:             instantFXEntity.Destination.BankAddress,
		ToCountryCode:             instantFXEntity.Destination.CountryCode,
		ToCountryAccountType:      instantFXEntity.Destination.CountryAccountType,
		ToCountryTransferCodeType: instantFXEntity.Destination.CountryTransferCodeType,
		ToCountryTransferCode:     instantFXEntity.Destination.CountryTransferCode,
		ToIntlTransferCodeType:    instantFXEntity.Destination.IntlTransferCodeType,
		ToIntlTransferCode:        instantFXEntity.Destination.IntlTransferCode,
		PaymentMethod:             instantFXEntity.Destination.PaymentMethod,
		RoutingNumber:             instantFXEntity.Destination.RoutingNumber,
		SwiftCode:                 instantFXEntity.Destination.SwiftCode,
		BankCode:                  instantFXEntity.Destination.BankCode,
		SortCode:                  instantFXEntity.Destination.SortCode,
		FromAccountType:           instantFXEntity.Source.AccountType,
		FromAccountName:           instantFXEntity.Source.AccountName,
		FromAccountNumber:         instantFXEntity.Source.AccountNumber,
		FromBankName:              instantFXEntity.Source.BankName,
		FromBankAddress:           instantFXEntity.Source.BankAddress,
		AgreedRate:                &rate.SystemRate,
		RateCurrency:              &rate.RateCurrency,
		ExpiresAt:                 transactionExpiresAt(rate.LockDuration),
		FromAddress:               instantFXEntity.Source.WalletAddress,
		ToAddress:                 instantFXEntity.Destination.WalletAddress,
	}, nil
}

// calculateTransferAmounts calculates all amounts and fees for the transfer
func (c *Core) calculateTransferAmounts(ctx context.Context, rate *models.SystemRate, instantFXEntity *dtos.InstantFXEntityDto) (*dtos.TransferCalculation, error) {
	// calculate equivalent amount in destination currency
	fromAmountBigFloat := instantFXEntity.FromAmount
	fromAmountBigFloatFloat, _ := fromAmountBigFloat.Float64()
	equivalentToAmount := calculateConversionAmount(rate, fromAmountBigFloat, instantFXEntity.FromCurrency, instantFXEntity.ToCurrency)
	equivalentToAmountFloat, _ := equivalentToAmount.Float64()

	// get total fees from exchange rate - already converted to fromCurrency though
	feeAmountWithCurrency := getTransactionFeesFromExchangeRate(fromAmountBigFloat, instantFXEntity.FromCurrency, rate)
	feeAmountFloat, _ := feeAmountWithCurrency.Fee.Float64()

	var (
		err                               error
		feesResponse                      *dtos.CryptoTransactionFeeResponseDto
		trxSource                         = instantFXEntity.Source.Source
		trxDestination                    = instantFXEntity.Destination.Source
		networkFee                        *big.Float
		networkFeeConverted               = helpers.CreateNewBigFloat(0)
		fireblocksDestination             *models.FireblocksTransactionDestination
		fireblocksVaultaProviderReference = c.Config.FireblocksVaultaProviderReference

		feeBreakdowns = []models.FeeBreakdown{
			{
				Provider: constants.ProviderVaulta,
				Fee:      helpers.ConvertBigFloatToFloat64(feeAmountWithCurrency.Fee),
				Currency: feeAmountWithCurrency.Currency,
			},
		}
	)

	switch {
	case trxDestination == constants.TransactionDestinationExternalWallet:
		externalWallet, err := c.repo.GetExternalWallet(ctx, helpers.Map{"id": instantFXEntity.Destination.Id})
		if err != nil {
			return nil, err
		}
		fireblocksDestination, _, err = c.determineExternalWalletFireblocksTransferDestination(ctx, externalWallet)
		if err != nil {
			return nil, err
		}
		// calculate fees on the fly
		if instantFXEntity.CryptoAssetId == nil {
			c.log.Error("crypto asset id is required")
			return nil, message.ErrSomethingWentWrong
		}

		feesResponse, err = c.getCryptoWalletTransferFee(ctx, fireblocksVaultaProviderReference, feeAmountFloat, *instantFXEntity.CryptoAssetId, equivalentToAmountFloat, instantFXEntity.ToCurrency, *fireblocksDestination, instantFXEntity.TransactionType)
		if err != nil {
			return nil, err
		}

		networkFee = helpers.CreateNewBigFloat(feesResponse.NetworkFee)
		networkFeeConverted = calculateConversionAmount(rate, helpers.CreateNewBigFloat(feesResponse.NetworkFee), instantFXEntity.ToCurrency, instantFXEntity.FromCurrency)

		feeBreakdowns = append(feeBreakdowns, models.FeeBreakdown{
			Provider: getProviderForCurrency(instantFXEntity.ToCurrency),
			Fee:      helpers.ConvertBigFloatToFloat64(networkFee),
			Currency: instantFXEntity.ToCurrency,
		})
	case trxSource == constants.TransactionSourceCryptoWallet:
		// calculate fees on the fly
		if instantFXEntity.CryptoAssetId == nil {
			c.log.Error("crypto asset id is required")
			return nil, message.ErrSomethingWentWrong
		}
		feesResponse, err = c.getCryptoWalletTransferFee(ctx, *instantFXEntity.Source.ProviderReference, feeAmountFloat, *instantFXEntity.CryptoAssetId, fromAmountBigFloatFloat, instantFXEntity.FromCurrency, models.FireblocksTransactionDestination{
			Id:   fireblocksVaultaProviderReference,
			Type: models.PeerTypeVaultAccount,
		}, instantFXEntity.TransactionType)
		if err != nil {
			return nil, err
		}

		networkFee = helpers.CreateNewBigFloat(feesResponse.NetworkFee)
		networkFeeConverted = networkFee // no need to convert

		feeBreakdowns = append(feeBreakdowns, models.FeeBreakdown{
			Provider: getProviderForCurrency(instantFXEntity.FromCurrency),
			Fee:      helpers.ConvertBigFloatToFloat64(networkFee),
			Currency: instantFXEntity.FromCurrency,
		})
	default:
		return nil, message.ErrInvalidInstantFXDestination(instantFXEntity.Destination.Source.ToString())
	}

	equivalentTotalFeeConverted := helpers.SumBigFloat(feeAmountWithCurrency.Fee, networkFeeConverted)

	// amount to be deducted
	totalDeductibleAmount := models.BigFloat{Float: helpers.SumBigFloat(fromAmountBigFloat, equivalentTotalFeeConverted)}

	if instantFXEntity.TransactionType == constants.TransactionTypeDepositInstantFX {
		// fromAMount will be = sentAmount + fee
		fromAmountBigFloat = helpers.SumBigFloat(fromAmountBigFloat, equivalentTotalFeeConverted)

		// equivalent toAmount = fromAmount - totalFee for deposit instant-fx
		toAmountBalance := helpers.SubtractBigFloat(fromAmountBigFloat, equivalentTotalFeeConverted)
		//equivalentToAmount = toAmountBalance
		equivalentToAmount = calculateConversionAmount(rate, toAmountBalance, instantFXEntity.FromCurrency, instantFXEntity.ToCurrency)
		equivalentToAmountFloat, _ = equivalentToAmount.Float64()
	}

	calc := &dtos.TransferCalculation{
		TotalEquivalentToAmount:       models.BigFloat{Float: equivalentToAmount},
		AmountBigFloat:                models.BigFloat{Float: fromAmountBigFloat},
		TotalDeductibleAmount:         totalDeductibleAmount,
		TotalFeeConverted:             equivalentTotalFeeConverted,
		TotalFeeConvertedCurrency:     instantFXEntity.FromCurrency, // we've converted fees to source currency
		Narration:                     instantFXEntity.Narration,
		TrxDestination:                trxDestination,
		FireblocksTransferDestination: fireblocksDestination,
		FeeBreakdown:                  feeBreakdowns,
	}

	return calc, nil
}

func (c *Core) determineExternalWalletFireblocksTransferDestination(ctx context.Context, externalWallet *models.ExternalWallet) (destination *models.FireblocksTransactionDestination, destinationId *uuid.UUID, err error) {
	isInternal, _ := c.isInternalWalletAddress(ctx, externalWallet.WalletAddress)
	if !isInternal {
		// set destination
		destination = &models.FireblocksTransactionDestination{
			Type:           models.PeerTypeOneTimeAddress,
			OneTimeAddress: &models.TransactionOneTimeAddress{Address: externalWallet.WalletAddress},
		}
		destinationId = &externalWallet.Id
	} else {
		// get destination crypto wallet by wallet address and token
		destCryptoWallet, err := c.repo.GetCryptoWallet(ctx, helpers.Map{"wallet_address": externalWallet.WalletAddress, "display_symbol": externalWallet.Currency, "network": externalWallet.Network})
		if err != nil {
			return destination, nil, err
		}
		if destCryptoWallet.Status != constants.CryptoWalletStatusActive.String() {
			return nil, nil, message.ErrCryptoWalletNotActive
		}

		// set destination
		destinationId = &destCryptoWallet.Id
		destination = &models.FireblocksTransactionDestination{
			Id:   destCryptoWallet.ProviderReference,
			Type: models.PeerTypeVaultAccount,
		}
	}
	return destination, destinationId, nil
}

func (c *Core) getInstantFXEntity(ctx context.Context, data *dtos.InstantFXDto, user *models.User) (*dtos.InstantFXEntityDto, error) {
	var entityDto = dtos.InstantFXEntityDto{
		BusinessId:      user.BusinessId,
		FromAmount:      helpers.CreateNewBigFloat(data.FromAmount),
		FromCurrency:    data.FromCurrency,
		ToCurrency:      data.ToCurrency,
		TrxDestination:  data.Destination,
		Narration:       data.Narration,
		TransactionType: constants.TransactionTypeDepositInstantFX,
	}
	if data.TransferFundingSourceType == constant.TransferFundingSourceTypeBalance {
		entityDto.TransactionType = constants.TransactionTypeBalanceInstantFX
	}
	switch data.Source {
	case constants.TransactionSourceAccount:
		// get source account details matching the fromCurrency
		account, err := c.repo.GetAccount(ctx, helpers.Map{"id": data.SourceId, "business_id": user.BusinessId, "currency": data.FromCurrency.ToString()})
		if err != nil {
			c.log.Debug("get account failed: %v", err)
			return nil, err
		}
		err = c.validateSourceAccount(account, data.FromCurrency.ToString())
		if err != nil {
			return nil, err
		}

		entityDto.Source.Id = account.Id
		entityDto.Source.Source = constants.TransactionSourceAccount
		entityDto.Source.Balance = account.Balance
		entityDto.Source.Currency = account.Currency
		entityDto.Source.Provider = constants.Provider(account.DefaultAccountDetails.Provider)

		entityDto.Source.AccountName = account.DefaultAccountDetails.AccountName
		entityDto.Source.AccountNumber = account.DefaultAccountDetails.AccountNumber
		entityDto.Source.BankName = account.DefaultAccountDetails.BankName
		entityDto.Source.BankAddress = account.DefaultAccountDetails.BankAddress
		entityDto.Source.ProviderReference = &account.DefaultAccountDetails.VirtualAccountId // needed for the new anchor flow

	case constants.TransactionSourceCryptoWallet:
		cryptoWallet, err := c.repo.GetCryptoWallet(ctx, helpers.Map{"id": data.SourceId, "business_id": user.BusinessId, "display_symbol": data.FromCurrency.ToString(), "network": data.FromNetwork.String()})
		if err != nil {
			c.log.Debug("get crypto wallet failed: %v", err)
			return nil, err
		}
		// check if account is active
		if cryptoWallet.Status != constants.CryptoWalletStatusActive.String() {
			return nil, message.ErrCryptoWalletNotActive
		}
		if cryptoWallet.Status == constants.CryptoWalletStatusPND.String() {
			return nil, message.ErrAccountRestricted
		}

		entityDto.Source.Id = cryptoWallet.Id
		entityDto.Source.Source = constants.TransactionSourceCryptoWallet
		entityDto.Source.Balance = cryptoWallet.Balance
		entityDto.Source.Currency = cryptoWallet.DisplaySymbol
		entityDto.Source.Network = &cryptoWallet.Network
		entityDto.Source.ProviderReference = &cryptoWallet.ProviderReference
		entityDto.Source.Provider = constants.Provider(cryptoWallet.Provider)
		entityDto.Source.WalletAddress = &cryptoWallet.WalletAddress
		entityDto.CryptoAssetId = &cryptoWallet.AssetId
	default:
		return nil, message.ErrInvalidInstantFXSource(data.Source.ToString())
	}
	switch data.Destination {
	case constants.TransactionDestinationBeneficiary:
		// get source beneficiary details matching the toCurrency
		beneficiary, err := c.repo.GetBeneficiary(ctx, helpers.Map{"id": data.DestinationId, "business_id": user.BusinessId, "currency": data.ToCurrency.ToString()})
		if err != nil {
			c.log.Debug("get beneficiary failed: %v", err)
			return nil, err
		}
		// validate beneficiary currency
		if beneficiary.Currency != data.ToCurrency.ToString() {
			return nil, message.ErrCurrencyMismatch
		}

		entityDto.Destination.Id = beneficiary.Id
		entityDto.Destination.Source = data.Destination
		entityDto.Destination.Currency = beneficiary.Currency
		entityDto.Destination.AccountType = beneficiary.AccountType
		entityDto.Destination.AccountName = &beneficiary.AccountName
		entityDto.Destination.AccountNumber = &beneficiary.AccountNumber
		entityDto.Destination.BankName = &beneficiary.BankName
		entityDto.Destination.BankAddress = beneficiary.BankAddress
		entityDto.Destination.RoutingNumber = beneficiary.RoutingNumber
		entityDto.Destination.SwiftCode = beneficiary.SwiftCode
		entityDto.Destination.BankCode = beneficiary.BankCode
		entityDto.Destination.SortCode = beneficiary.SortCode
		entityDto.Destination.PaymentMethod = &beneficiary.PaymentMethod

		entityDto.Destination.Provider = getProviderForCurrency(data.ToCurrency)
		entityDto.Narration = fmt.Sprintf("Disbursement to %s - %s", helpers.FromSlug(beneficiary.AccountName), data.Narration)

	case constants.TransactionDestinationExternalWallet:
		// get matching external wallet by id
		externalWallet, err := c.repo.GetExternalWallet(ctx, helpers.Map{"id": data.DestinationId, "business_id": user.BusinessId, "currency": data.ToCurrency.ToString(), "network": data.ToNetwork})
		if err != nil {
			return nil, err
		}

		// if externalWallet is not active, fail fast
		if externalWallet.Status != constants.ExternalWalletStatusActive.String() {
			return nil, message.ErrExternalWalletNotActive
		}

		entityDto.Destination.Id = externalWallet.Id
		entityDto.Destination.Source = constants.TransactionDestinationExternalWallet
		entityDto.Destination.Currency = externalWallet.Currency
		entityDto.Destination.Network = &externalWallet.Network
		entityDto.Destination.WalletAddress = &externalWallet.WalletAddress
		entityDto.Destination.Provider = constants.Provider(externalWallet.Provider)
		entityDto.Destination.WalletAddress = &externalWallet.WalletAddress
		entityDto.CryptoAssetId = externalWallet.AssetId
		entityDto.Narration = fmt.Sprintf("Disbursement to %s - %s", externalWallet.Slug, data.Narration)
	default:
		return nil, message.ErrInvalidInstantFXDestination(data.Destination.ToString())
	}
	return &entityDto, nil
}

func (c *Core) GetInstantFxFee(ctx context.Context, data *dtos.GetInstantFxFeeDto) *response.Response {
	// get exchange rate
	rate, err := c.repo.GetLatestExchangeRate(ctx, helpers.Map{"from_currency": data.FromCurrency, "to_currency": data.ToCurrency})
	if err != nil {
		return response.ServerError(err)
	}

	var (
		destination     models.FireblocksTransactionDestination
		isCryptoRelated bool
		cryptoCurrency  constants.Currency
		cryptoNetwork   *constants.Network
		transactionType = constants.TransactionTypeBalanceInstantFX
	)

	// get fees
	feeAmount := getTransactionFeesFromExchangeRate(big.NewFloat(data.Amount), data.FromCurrency, rate)
	feeFloat, _ := feeAmount.Fee.Float64()

	if data.TransferFundingSourceType == constant.TransferFundingSourceTypeDeposit {
		transactionType = constants.TransactionTypeDepositInstantFX
	}
	if err = data.FromCurrency.IsCryptoAndSupported(data.FromNetwork); err == nil {
		cryptoCurrency = data.FromCurrency
		cryptoNetwork = data.FromNetwork
		isCryptoRelated = true
	}

	if err = data.ToCurrency.IsCryptoAndSupported(data.ToNetwork); err == nil {
		cryptoCurrency = data.ToCurrency
		cryptoNetwork = data.ToNetwork
		isCryptoRelated = true
	}

	if isCryptoRelated {
		assetDetails, err := service.FindSupportedAsset(ctx, c.Config.AppEnv, c.log, c.redisService, c.fireblocksService, cryptoCurrency.ToString(), cryptoNetwork.String())
		if err != nil {
			return response.ServerError(err)
		}
		providerReference := c.Config.FireblocksVaultaProviderReference
		destination = models.FireblocksTransactionDestination{
			Id:   providerReference,
			Type: models.PeerTypeVaultAccount,
		}
		feesResponse, err := c.getCryptoWalletTransferFee(ctx, providerReference, 0, assetDetails.LegacyId, data.Amount, cryptoCurrency, destination, transactionType)
		if err != nil {
			return response.ServerError(err)
		}
		// convert network fee to from currency
		networkFeeConverted := calculateConversionAmount(rate, helpers.CreateNewBigFloat(feesResponse.NetworkFee), feesResponse.Currency, data.FromCurrency)
		networkFeeConvertedFloat, _ := networkFeeConverted.Float64()

		// add the converted network fee
		feeFloat += networkFeeConvertedFloat
	}

	instantFxFee := &dtos.InstantFxFeeDto{
		FromAmount:   data.Amount,
		FromCurrency: data.FromCurrency,
		FeeAmount:    feeFloat,
		FeeCurrency:  data.FromCurrency,
	}

	return response.Success(constants.TransactionFeeSuccessfullyFetched, instantFxFee)
}

func (c *Core) sendInstantFXTransactionNotification(ctx context.Context, txn *models.Transaction, sourceBalanceId uuid.UUID, template constant.NotificationTemplate) error {
	business, err := c.repo.GetBusiness(ctx, helpers.Map{"id": txn.BusinessId})
	if err != nil {
		return err
	}

	balance, err := c.getBalanceIfRequired(ctx, sourceBalanceId)
	if err != nil {
		return err
	}

	content := buildNotificationContent(txn, business.CompanyName, balance)
	hashUrl := models.BuildBlockChainExplorerURL(c.Config.AppEnv, txn.TxnHash, constants.Network(*txn.FromNetwork))
	if hashUrl != nil {
		content["hashUrl"] = *hashUrl
	}

	addTransactionDetailsToNotificationContent(content, txn)

	emailUser := &models.NotificationUser{
		Email: business.Email,
	}

	return c.SendNotification(ctx, emailUser, template, content)
}

func (c *Core) getBalanceIfRequired(ctx context.Context, sourceBalanceId uuid.UUID) (*models.Balance, error) {
	if sourceBalanceId == uuid.Nil {
		return nil, nil
	}
	return c.repo.GetBalanceById(ctx, sourceBalanceId)
}

func buildNotificationContent(txn *models.Transaction, companyName string, balance *models.Balance) helpers.Map {
	content := helpers.Map{
		"fromAmount":   helpers.FormatMoney(txn.FromCurrency, txn.FromAmount.Float, constants.Currency(txn.FromCurrency).HasMinor()),
		"toAmount":     helpers.FormatMoney(txn.ToCurrency, txn.ToAmount.Float, constants.Currency(txn.ToCurrency).HasMinor()),
		"type":         constants.TransactionType(txn.TransactionType).GetMappedString(),
		"narration":    txn.Narration,
		"feeAmount":    helpers.FormatMoney(txn.FeeCurrency, helpers.CreateNewBigFloat(txn.Fee), constants.Currency(txn.FeeCurrency).HasMinor()),
		"mode":         txn.Mode,
		"status":       txn.Status,
		"companyName":  companyName,
		"subject":      fmt.Sprintf("%s-%s Instant FX Transaction Notification", txn.FromCurrency, txn.ToCurrency),
		"txnTime":      helpers.FormatTime(txn.CreatedAt, "Africa/Lagos"),
		"exchangeRate": helpers.FormatMoney(*txn.RateCurrency, helpers.CreateNewBigFloat(*txn.AgreedRate), constants.Currency(*txn.RateCurrency).HasMinor()),
	}

	if balance != nil {
		content["current_balance"] = helpers.FormatMoney(txn.FromCurrency, balance.AvailableBalance.Float, constants.Currency(txn.FromCurrency).HasMinor())
	}

	return content
}

func addTransactionDetailsToNotificationContent(content helpers.Map, txn *models.Transaction) helpers.Map {
	content["transactionType"] = txn.TransactionType

	// to wallet details
	if txn.ToAddress != nil {
		content["toAddress"] = *txn.ToAddress
	}
	if txn.ToNetwork != nil {
		content["toNetwork"] = *txn.ToNetwork
	}

	// from wallet details
	if txn.FromAddress != nil {
		content["fromAddress"] = *txn.FromAddress
	}
	if txn.FromNetwork != nil {
		content["fromNetwork"] = *txn.FromNetwork
	}

	// from account details
	if txn.FromAccountName != nil {
		content["fromAccountName"] = *txn.FromAccountName
	}
	if txn.FromAccountNumber != nil {
		content["fromAccountNumber"] = *txn.FromAccountNumber
	}
	if txn.FromBankName != nil {
		content["fromBankName"] = *txn.FromBankName
	}
	if txn.FromBankAddress != nil {
		content["fromBankAddress"] = *txn.FromBankAddress
	}

	// to account details
	if txn.ToAccountName != nil {
		content["toAccountName"] = *txn.ToAccountName
	}
	if txn.ToAccountNumber != nil {
		content["toAccountNumber"] = *txn.ToAccountNumber
	}
	if txn.ToBankName != nil {
		content["toBankName"] = *txn.ToBankName
	}
	if txn.ToBankAddress != nil {
		content["toBankAddress"] = *txn.ToBankAddress
	}

	// others
	content["reference"] = txn.Reference
	if txn.FailureReason != nil {
		content["failureReason"] = *txn.FailureReason
	}

	return content
}

func (c *Core) validateSourceAccount(account *models.Account, currency string) error {
	if account.Status == constants.AccountStatusPND.ToString() {
		return message.ErrAccountRestricted
	}
	if account.Status != constants.AccountStatusActive.ToString() {
		return message.ErrAccountNotActive
	}
	if account.DefaultAccountDetails == nil {
		return message.ErrAccountDetailNotFound
	}
	// validate currency with account currency
	if account.Currency != currency {
		return message.ErrCurrencyMismatch
	}
	return nil
}
