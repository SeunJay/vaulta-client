package core

import (
	"context"
	"math/big"

	"github.com/google/uuid"

	"backend.app/src/dtos"
	"github.com/Vaulta-Inc/go-internals/common/constants"
	"github.com/Vaulta-Inc/go-internals/common/helpers"
	"github.com/Vaulta-Inc/go-internals/models"
	"github.com/Vaulta-Inc/go-internals/response"
)

func (c *Core) ApiGetCryptoWallets(ctx context.Context, business *models.Business, query *models.APIPagingDto) *response.Response {
	result, err := c.repo.GetAllCryptoWallets(ctx, business.Id, query)
	if err != nil {
		return response.ServerError(err)
	}
	// pre-allocate
	walletsWithBalances := make([]*dtos.ApiCryptoWalletDto, len(result.CryptoWallets))

	// let's process each wallet
	for i, wallet := range result.CryptoWallets {
		walletsWithBalances[i] = parseApiCryptoWalletWithBalance(wallet)
	}

	// return results
	results := dtos.ApiCryptoWalletsDto{
		CryptoWallets: walletsWithBalances,
		PageInfo:      result.PageInfo,
	}

	return response.Success(constants.CryptoWalletsSuccessfullyFetched, results)
}

// ApiGetSingleCryptoWallet gets a single crypto wallet by its id via api
func (c *Core) ApiGetSingleCryptoWallet(ctx context.Context, cryptoWalletId uuid.UUID, business *models.Business) *response.Response {
	cryptoWallet, err := c.repo.GetCryptoWallet(ctx, helpers.Map{"id": cryptoWalletId, "business_id": business.Id})
	if err != nil {
		return response.ServerError(err)
	}

	return response.Success(constants.CryptoWalletSuccessfullyFetched, parseApiCryptoWalletWithBalance(cryptoWallet))
}

// parseCryptoWalletWithBalance parses crypto wallet details with internal balance object
func parseApiCryptoWalletWithBalance(cryptoWallet *models.CryptoWallet) *dtos.ApiCryptoWalletDto {
	// extract to balance dto
	var balance *dtos.ApiBalanceDto
	if cryptoWallet.Balance != nil {
		currency := constants.Currency(cryptoWallet.DisplaySymbol)
		floatAmount := func(amount *big.Float) float64 {
			amt, _ := amount.Float64()
			return amt
		}
		balance = &dtos.ApiBalanceDto{
			Total:        floatAmount(cryptoWallet.Balance.Total.Float),
			LockedAmount: floatAmount(cryptoWallet.Balance.LockedAmount.Float),
			Available:    floatAmount(cryptoWallet.Balance.AvailableBalance.Float),
			Pending:      floatAmount(cryptoWallet.Balance.Pending.Float),
			Currency:     currency.ToString(),
			HasMinor:     currency.HasMinor(),
		}
	}

	// build response dto
	return &dtos.ApiCryptoWalletDto{
		Id:            cryptoWallet.Id,
		WalletAddress: cryptoWallet.WalletAddress,
		Asset:         constants.Currency(cryptoWallet.DisplaySymbol),
		Network:       constants.Network(cryptoWallet.Network),
		Status:        cryptoWallet.Status,
		Balance:       balance,
		CreatedAt:     cryptoWallet.CreatedAt,
		UpdatedAt:     cryptoWallet.UpdatedAt,
	}
}
