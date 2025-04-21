package core

import (
	"context"
	"fmt"
	"math/big"
	"strings"
	"time"

	"backend.app/src/common/constant"
	"backend.app/src/dtos"
	"github.com/Vaulta-Inc/go-internals/common/helpers"
	"github.com/Vaulta-Inc/go-internals/models"
	"github.com/Vaulta-Inc/go-internals/response"
)

func (c *Core) TestDebitBalance(ctx context.Context, data *dtos.TransferDto, user *models.User) *response.Response {
	// find and verify balance
	balance, err := c.findAndVerifyBalance(ctx, data.BalanceId, 10)
	if err != nil {
		return response.ServerError(err)
	}
	// lock balance
	// debit to gl account
	amountFloat := big.NewFloat(data.FromAmount)
	amount := models.BigFloat{Float: amountFloat}
	newTxn := &models.Transaction{
		BusinessId:      user.BusinessId,
		Reference:       helpers.GenerateUniqueReferenceId(12),
		Channel:         "app",
		Mode:            "debit",
		TransactionType: "local-transfer",
		FromAmount:      amount,
		FromCurrency:    data.FromCurrency.ToString(),
		ToAmount:        amount,
		Status:          "success",
		ToCurrency:      data.FromCurrency.ToString(),
		ToAccountType:   "deposit",
		ToAccountName:   "dada ibrahim",
		ToAccountNumber: "094543219",
		ToBankName:      "UBA",
		ToBankAddress:   "ikeja lagos",
		ToCountryCode:   "NG",
		CurrentStage:    1,
		AgreedRate:      1.0,
		ExpiresAt:       time.Now(),
	}
	txn, err := c.repo.CreateTransaction(ctx, newTxn)
	if err != nil {
		return response.ServerError(err)
	}
	// get gl account
	glAccount, err := c.repo.GetSingleGlAccount(ctx, helpers.Map{"currency": data.FromCurrency, "slug": fmt.Sprintf("%s-main", strings.ToLower(string(data.FromCurrency)))})
	if err != nil {
		return response.ServerError(err)
	}

	glSplit := []models.GlAccountSplit{
		{
			Amount:  amount,
			Balance: *glAccount.Balance,
		},
	}
	result, err := c.CreditBalanceFromGl(ctx, balance.Id, txn.Id, glSplit, amount)
	if err != nil {
		return response.ServerError(err)
	}

	return response.Success(constant.Success, result)
}
