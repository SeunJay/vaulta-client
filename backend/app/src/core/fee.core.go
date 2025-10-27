package core

import (
	"context"
	"fmt"
	"math/big"
	"strconv"
	"strings"

	"github.com/google/uuid"

	"backend.app/src/common/message"
	"backend.app/src/dtos"
	"github.com/Vaulta-Inc/go-internals/common/constants"
	"github.com/Vaulta-Inc/go-internals/common/helpers"
	"github.com/Vaulta-Inc/go-internals/models"
	"github.com/Vaulta-Inc/go-internals/response"
)

// GetTransactionFee returns the total transaction fee for a currency based on a transaction type, and an optional amount value
func (c *Core) getTransactionFee(ctx context.Context, data dtos.CalculateFeesDto) (*models.AmountFeeResponse, error) {
	transactionFees, err := c.calculateTransactionFees(ctx, data)
	if err != nil && err != message.ErrTransactionFeeNotFound {
		return nil, err
	}
	if len(transactionFees) < 1 {
		return &models.AmountFeeResponse{}, nil
	}
	var totalFees float64

	for _, fee := range transactionFees {
		totalFees += fee.FeeAmount
	}

	return &models.AmountFeeResponse{
		Amount:   data.Amount,
		Fee:      totalFees,
		Currency: data.Currency.ToString(),
		ToDebit:  data.Amount + totalFees,
		ToCredit: data.Amount - totalFees,
	}, nil
}

func (c *Core) GetTransactionFee(ctx context.Context, data *dtos.GetTransactionFeeDto) *response.Response {
	var (
		provider constants.Provider
		err      error
	)
	currencySetting, err := c.getSingleCurrencySetting(ctx, data.Currency)
	if err != nil {
		return response.ServerError(err)
	}
	switch data.TransactionType.IsDeposit() {
	case true:
		provider = currencySetting.Providers.DefaultInflow

	default:
		provider = currencySetting.Providers.DefaultOutflow
	}
	feeDto := dtos.CalculateFeesDto{
		Currency:        data.Currency,
		TransactionType: data.TransactionType,
		Amount:          data.Amount,
		Provider:        &provider,
	}

	if data.Country != "" {
		feeDto.Country = &data.Country
	}
	if data.MomoProvider != "" {
		feeDto.MomoProvider = &data.MomoProvider
	}

	if data.PaymentMethod != "" {
		feeDto.PaymentMethod = &data.PaymentMethod
	}

	//  data.Currency, data.TransactionType, data.Amount, &provider
	transactionFees, err := c.getTransactionFee(ctx, feeDto)
	if err != nil {
		return response.ServerError(err)
	}
	return response.Success(constants.TransactionFeeSuccessfullyFetched, transactionFees)
}
func (c *Core) calculateTransactionFees(ctx context.Context, data dtos.CalculateFeesDto) ([]*models.FeeStructure, error) {
	query := helpers.Map{"currency": data.Currency, "transaction_type": data.TransactionType}
	if data.Provider != nil {
		query["provider"] = *data.Provider
	}
	if data.Country != nil {
		query["country"] = *data.Country
	}
	if data.PaymentMethod != nil {
		query["payment_method"] = *data.PaymentMethod
	}
	if data.MomoProvider != nil {
		query["momo_provider"] = *data.MomoProvider
	}

	fees, err := c.repo.GetMultipleFees(ctx, query)
	if err != nil {
		return nil, err
	}

	var feeStructures []*models.FeeStructure

	for _, fee := range fees {
		if fee.Status != constants.FeeStatusActive.String() {
			continue
		}
		var feeAmount float64

		if fee.Fee != nil {
			feeAmount += *fee.Fee
		}

		if fee.Percentage != nil {
			feePercentage := *fee.Percentage
			feeAmount += (feePercentage / 100) * data.Amount
		}
		if fee.Range != nil {
			var rangeFee float64
			for _, data := range fee.Range.Data {
				isWithinRange := data.Amount >= data.Min && (data.Amount <= data.Max || data.Max == -1)
				if isWithinRange {
					switch data.FeeType {
					case constants.FeeTypeFlat:
						rangeFee += data.Amount
					case constants.FeeTypePercentage:

						percent := (data.Amount / 100) * data.Amount
						rangeFee += percent
					}
					if rangeFee > data.Cap && data.Cap != 0 {
						rangeFee = data.Cap
					}
					// add rangeFee to running feeAmount
					feeAmount += rangeFee
					break // we should not have more than one rangeData for the amount passed in
				}
			}
		}

		if feeAmount > fee.Cap && fee.Cap != 0 {
			feeAmount = fee.Cap
		}

		feeStructure := models.FeeStructure{
			FeeAmount: feeAmount,
			TxnAmount: data.Amount,
			Provider:  fee.Provider,
			Currency:  fee.Currency,
		}

		feeStructures = append(feeStructures, &feeStructure)
	}

	return feeStructures, nil
}

func (c *Core) GetCryptoTransferFee(ctx context.Context, data *dtos.GetCryptoTransferFeeDto, user *models.User) *response.Response {
	// check if business id exists on record
	sourceBusiness, err := c.repo.GetBusiness(ctx, helpers.Map{"id": user.BusinessId})
	if err != nil {
		return response.ServerError(err)
	}
	// confirm that source business has been activated
	if sourceBusiness.Status != constants.BusinessStatusActive.ToString() {
		return response.BadRequest(message.ErrBusinessNotActive)
	}

	// using the token and network, search if we have the crypto wallet already created for business
	sourceCryptoWallet, err := c.repo.GetCryptoWallet(ctx, helpers.Map{"business_id": sourceBusiness.Id, "display_symbol": data.Token.ToString()})
	if err != nil {
		return response.ServerError(err)
	}

	var destination models.FireblocksTransactionDestination

	// so we're treating wallet to wallet
	if data.WalletAddress != nil {
		// get destination crypto wallet by wallet address and token
		destCryptoWallet, err := c.repo.GetCryptoWallet(ctx, helpers.Map{"wallet_address": data.WalletAddress, "display_symbol": data.Token.ToString(), "network": data.Network.String()})
		if err != nil {
			return response.BadRequest(err)
		}

		// set destination
		destination = models.FireblocksTransactionDestination{
			Id:   destCryptoWallet.ProviderReference,
			Type: models.PeerTypeVaultAccount,
		}
	}

	if data.ExternalWalletId != nil {
		// get matching external wallet by id
		externalWallet, err := c.repo.GetExternalWallet(ctx, helpers.Map{"id": data.ExternalWalletId, "business_id": user.BusinessId, "currency": data.Token.ToString(), "network": data.Network.String()})
		if err != nil {
			return response.BadRequest(err)
		}

		// if externalWallet is not active, fail fast
		if externalWallet.Status != constants.ExternalWalletStatusActive.String() {
			return response.BadRequest(message.ErrExternalWalletNotActive)
		}

		// confirm also that one of the internal wallet addresses in our fireblocks workspace is not being used.
		// if used, set a flag on this external account to treat its transactions as wallet to wallet(internal)
		// TODO: we will remove this when all existing external wallets are updated to use the new wallet to wallet(internal) flow
		// change to: if externalWallet.IsInternalWallet == nil || (externalWallet.IsInternalWallet != nil && *externalWallet.IsInternalWallet){}
		isInternal, _ := c.isInternalWalletAddress(ctx, externalWallet.WalletAddress)

		if !isInternal {
			// set destination
			destination = models.FireblocksTransactionDestination{
				Type:           models.PeerTypeOneTimeAddress,
				OneTimeAddress: &models.TransactionOneTimeAddress{Address: externalWallet.WalletAddress},
			}
		} else {
			// get destination crypto wallet by wallet address and token
			destCryptoWallet, err := c.repo.GetCryptoWallet(ctx, helpers.Map{"wallet_address": externalWallet.WalletAddress, "display_symbol": data.Token.ToString(), "network": data.Network.String()})
			if err != nil {
				return response.BadRequest(err)
			}
			// set destination
			destination = models.FireblocksTransactionDestination{
				Id:   destCryptoWallet.ProviderReference,
				Type: models.PeerTypeVaultAccount,
			}
		}
	}

	internalFees, err := c.getTotalInternalTransactionFees(ctx, data.Token, data.Amount, constants.ProviderFireblocks, constants.TransactionTypeCryptoWalletToWallet)
	if err != nil {
		return response.ServerError(err)
	}

	// find asset details in supported assets, if not available, fail fast
	key := fmt.Sprintf("%s:%s:%s", constants.RedisKeySupportedCryptoAssetIds.ToString(), strings.ToLower(data.Token.ToString()), constants.ProviderFireblocks.String())
	assetDetails, err := c.fireblocksService.FindSupportedAsset(ctx, key, data.Token, constants.Network(sourceCryptoWallet.Network))
	if err != nil {
		return response.BadRequest(err)
	}

	amount := models.BigFloat{Float: big.NewFloat(data.Amount)}

	estimatedFee, err := c.fireblocksService.EstimateTransactionFee(ctx, models.CreateVaultTransactionRequest{
		AssetID: assetDetails.LegacyId,
		Amount:  amount.String(),
		Source: models.TransactionSource{
			Id:   sourceCryptoWallet.ProviderReference,
			Type: models.PeerTypeVaultAccount,
		},
		Destination: destination,
	}, uuid.NewString())
	if err != nil {
		return response.ServerError(err)
	}

	networkFee, _ := strconv.ParseFloat(estimatedFee.Low.NetworkFee, 0)
	fee := dtos.CryptoTransactionFeeResponseDto{
		Fee:        internalFees,
		NetworkFee: networkFee,
		Currency:   data.Token,
	}

	return response.Success(constants.CryptoNetworkFeeSuccessfullyFetched, fee)
}

func (c *Core) getTotalInternalTransactionFees(ctx context.Context, currency constants.Currency, amount float64, provider constants.Provider, transactionType constants.TransactionType) (float64, error) {
	transactionFees, err := c.calculateTransactionFees(ctx, dtos.CalculateFeesDto{
		Currency:        currency,
		TransactionType: transactionType,
		Amount:          amount,
		Provider:        &provider,
	})
	if err != nil {
		return 0, err
	}

	var totalFees float64
	for _, fee := range transactionFees {
		totalFees += fee.FeeAmount
	}

	return totalFees, nil
}

// lite function to get wallet transfer fee - wallet to wallet ot to external
func (c *Core) getCryptoWalletTransferFee(ctx context.Context, sourceCryptoWalletProviderReference string, internalFees float64, legacyAssetId string, inputAmount float64, currency constants.Currency, destination models.FireblocksTransactionDestination, transactionType constants.TransactionType) (*dtos.CryptoTransactionFeeResponseDto, error) {
	amount := models.BigFloat{Float: helpers.CreateNewBigFloat(inputAmount)}
	estimatedFee, err := c.fireblocksService.EstimateTransactionFee(ctx, models.CreateVaultTransactionRequest{
		AssetID: legacyAssetId,
		Amount:  amount.String(),
		Source: models.TransactionSource{
			Id:   sourceCryptoWalletProviderReference,
			Type: models.PeerTypeVaultAccount,
		},
		Destination: destination,
	}, uuid.NewString())
	if err != nil {
		return nil, err
	}

	networkFee, _ := strconv.ParseFloat(estimatedFee.High.NetworkFee, 64) // little markup as profit

	// !!!: when using a deposit option for instant fx, network fees will be double
	if transactionType == constants.TransactionTypeDepositInstantFX {
		networkFee *= 2
	}
	fee := dtos.CryptoTransactionFeeResponseDto{
		Fee:        internalFees,
		NetworkFee: networkFee,
		Currency:   currency,
	}

	return &fee, nil
}
