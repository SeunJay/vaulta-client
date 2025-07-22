package core

import (
	"context"
	"math/big"
	"strconv"

	"github.com/Vaulta-Inc/go-internals/common/constants"
	"github.com/Vaulta-Inc/go-internals/common/helpers"
	"github.com/Vaulta-Inc/go-internals/models"
	"github.com/Vaulta-Inc/go-internals/response"
	"github.com/google/uuid"

	"backend.app/src/common/message"
	"backend.app/src/dtos"
)

// GetTransactionFee returns the total transaction fee for a currency based on a transaction type, and an optional amount value
func (c *Core) getTransactionFee(ctx context.Context, currency constants.Currency, transactionType constants.TransactionType, amount float64, provider *constants.Provider) (*models.AmountFeeResponse, error) {
	transactionFees, err := c.calculateTransactionFees(ctx, currency, transactionType, amount, provider)
	if err != nil {
		return nil, err
	}

	var totalFees float64

	for _, fee := range transactionFees {
		totalFees += fee.FeeAmount
	}

	return &models.AmountFeeResponse{
		Amount:   amount,
		Fee:      totalFees,
		ToDebit:  amount + totalFees,
		ToCredit: amount - totalFees,
	}, nil
}

func (c *Core) GetTransactionFee(ctx context.Context, data *dtos.GetTransactionFeeDto) *response.Response {
	transactionFees, err := c.getTransactionFee(ctx, data.Currency, data.TransactionType, data.Amount, nil)
	if err != nil {
		return response.ServerError(err)
	}
	return response.Success(constants.TransactionFeeSuccessfullyFetched, transactionFees)
}
func (c *Core) calculateTransactionFees(ctx context.Context, currency constants.Currency, transactionType constants.TransactionType, amount float64, provider *constants.Provider) ([]*models.FeeStructure, error) {
	query := helpers.Map{"currency": currency, "transaction_type": transactionType}
	if provider != nil {
		query["provider"] = *provider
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
			feeAmount += (feePercentage / 100) * amount
		}
		if fee.Range != nil {
			var rangeFee float64
			for _, data := range fee.Range.Data {
				isWithinRange := amount >= data.Min && (amount <= data.Max || data.Max == -1)
				if isWithinRange {
					switch data.FeeType {
					case constants.FeeTypeFlat:
						rangeFee += data.Amount
					case constants.FeeTypePercentage:

						percent := (data.Amount / 100) * amount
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
			TxnAmount: amount,
			Provider:  fee.Provider,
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
		externalWallet, err := c.repo.GetExternalWallet(ctx, helpers.Map{"id": data.ExternalWalletId, "currency": data.Token.ToString(), "network": data.Network.String()})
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
		isInternal, _ := c.IsInternalWalletAddress(ctx, externalWallet.WalletAddress)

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
	assetDetails, err := c.findSupportedAsset(ctx, data.Token.ToString(), sourceCryptoWallet.Network)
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
	}

	return response.Success(constants.CryptoNetworkFeeSuccessfullyFetched, fee)
}

func (c *Core) getTotalInternalTransactionFees(ctx context.Context, token constants.Currency, amount float64, provider constants.Provider, transactionType constants.TransactionType) (float64, error) {
	transactionFees, err := c.calculateTransactionFees(ctx, token, transactionType, amount, &provider)
	if err != nil {
		return 0, err
	}

	var totalFees float64
	for _, fee := range transactionFees {
		totalFees += fee.FeeAmount
	}

	return totalFees, nil
}

// lite function to get wallet-to-wallet transfer fee
func (c *Core) getCryptoWalletToWalletTransferFee(ctx context.Context, sourceCryptoWalletProviderReference string, token constants.Currency, legacyAssetId string, inputAmount float64, destCryptoWalletProviderReference string) *response.Response {
	internalFees, err := c.getTotalInternalTransactionFees(ctx, token, inputAmount, constants.ProviderFireblocks, constants.TransactionTypeCryptoWalletToWallet)
	if err != nil {
		return response.ServerError(err)
	}

	amount := models.BigFloat{Float: big.NewFloat(inputAmount)}
	// set destination
	destination := models.FireblocksTransactionDestination{
		Id:   destCryptoWalletProviderReference,
		Type: models.PeerTypeVaultAccount,
	}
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
		return response.ServerError(err)
	}

	networkFee, _ := strconv.ParseFloat(estimatedFee.Low.NetworkFee, 0)
	fee := dtos.CryptoTransactionFeeResponseDto{
		Fee:        internalFees,
		NetworkFee: networkFee,
	}

	return response.Success(constants.CryptoNetworkFeeSuccessfullyFetched, fee)
}

// lite function to get wallet to external wallet transfer fee
func (c *Core) getCryptoWalletToExternalWalletTransferFee(ctx context.Context, sourceCryptoWalletProviderReference string, token constants.Currency, legacyAssetId string, inputAmount float64, externalWalletAddress string) *response.Response {
	internalFees, err := c.getTotalInternalTransactionFees(ctx, token, inputAmount, constants.ProviderFireblocks, constants.TransactionTypeCryptoWalletToWallet)
	if err != nil {
		return response.ServerError(err)
	}

	amount := models.BigFloat{Float: big.NewFloat(inputAmount)}
	// set destination
	destination := models.FireblocksTransactionDestination{
		Type:           models.PeerTypeOneTimeAddress,
		OneTimeAddress: &models.TransactionOneTimeAddress{Address: externalWalletAddress},
	}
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
		return response.ServerError(err)
	}

	// set key on redis
	networkFee, _ := strconv.ParseFloat(estimatedFee.Low.NetworkFee, 64)
	fee := dtos.CryptoTransactionFeeResponseDto{
		Fee:        internalFees,
		NetworkFee: networkFee,
	}

	return response.Success(constants.CryptoNetworkFeeSuccessfullyFetched, fee)
}
