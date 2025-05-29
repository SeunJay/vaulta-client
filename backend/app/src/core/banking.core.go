package core

import (
	"context"
	"encoding/json"

	"backend.app/src/common/constant"
	"backend.app/src/dtos"
	"github.com/Vaulta-Inc/go-internals/models"
	"github.com/Vaulta-Inc/go-internals/response"
)

// GetAllBanks get all nigerian banks
func (c *Core) GetAllBanks(ctx context.Context) *response.Response {
	var banks []*models.BankInfo
	// check on redis
	storedBanks, _ := c.redisService.JsonGet(ctx, constant.RedisKeyBankingAllBanks.ToString())
	if storedBanks != nil {
		s := []byte(storedBanks.(string))
		json.Unmarshal(s, &banks)

		// return stored banks
		return response.Success(constant.BanksFetchedSuccessfully, banks)
	}

	// get all banks from anchor
	anchorBanks, err := c.banking.Anchor.GetBanks()
	if err != nil {
		return response.ServerError(err)
	}

	for _, bank := range anchorBanks {
		b := &models.BankInfo{
			Name:     bank.Attributes.Name,
			BankCode: bank.Attributes.NipCode,
		}
		banks = append(banks, b)
	}

	// add to redis
	c.redisService.JsonSetArray(ctx, constant.RedisKeyBankingAllBanks.ToString(), banks)

	return response.Success(constant.BanksFetchedSuccessfully, banks)
}

// VerifyAccountNumber resolve bank name and account info for an NGN account number
func (c *Core) VerifyAccountNumber(ctx context.Context, data *dtos.VerifyAccountNumberDto) *response.Response {
	accountInfo, err := c.banking.Anchor.VerifyAccountNumber(data.BankCode, data.AccountNumber)
	if err != nil {
		return response.ServerError(err)
	}

	accountData := &dtos.VerifiedAccountDto{
		AccountName:   accountInfo.Attributes.AccountName,
		AccountNumber: accountInfo.Attributes.AccountNumber,
		BankCode:      accountInfo.Attributes.Bank.NipCode,
		BankName:      accountInfo.Attributes.Bank.Name,
	}
	return response.Success(constant.AccountNumberVerifiedSuccessfully, accountData)
}
