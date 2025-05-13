package core

import (
	"context"
	"fmt"
	"math/big"
	"time"

	"github.com/Vaulta-Inc/go-internals/common/constants"
	"github.com/Vaulta-Inc/go-internals/common/helpers"
	"github.com/Vaulta-Inc/go-internals/models"
	"github.com/google/uuid"

	"backend.app/src/common/constant"
	"backend.app/src/common/message"
)

// createBalance creates a new balance
func (c *Core) createBalance(ctx context.Context, currency constants.Currency, hasMinor bool, user *models.User, source *models.AuditSource) (*uuid.UUID, error) {
	balance := models.Balance{}
	balance.NewBalance(hasMinor, currency)
	newBalance, err := c.createBalanceWithHistory(ctx, &balance)
	if err != nil {
		return nil, err
	}

	id := newBalance.Id

	// add to audit log
	if err = c.logBalanceCreated(ctx, user, currency, id, source); err != nil {
		c.log.Debug(">>>>> ERROR ADDING BALANCE CREATED ACTION TO AUDIT LOG: %v", err)
	}
	return &id, nil
}

// createBalanceWithHistory creates a history for the balance
func (c *Core) createBalanceWithHistory(ctx context.Context, balance *models.Balance) (*models.Balance, error) {
	// hash balance
	_, hashedBalance := helpers.GetEntityComputedHash(balance)
	balance.Hash = hashedBalance
	balance.Sequence = 1
	// save to db
	return c.repo.CreateBalanceWithHistory(ctx, *balance)
}

// findAndVerifyBalance finds and verify a balance row
func (c *Core) findAndVerifyBalance(ctx context.Context, balanceId uuid.UUID, limit int64) (*models.Balance, error) {
	balance, err := c.repo.GetBalanceById(ctx, balanceId)
	if err != nil {
		return nil, err
	}

	verified, err := c.verifyBalance(ctx, balance)
	if err != nil {
		return nil, err
	}
	if !verified {
		return nil, message.ErrInvalidBalance
	}

	return balance, nil
}

// verifyBalance verifies the history of a balance row
func (c *Core) verifyBalance(ctx context.Context, balance *models.Balance) (bool, error) {
	var hasHistory bool
	_, hashedBalance := helpers.GetEntityComputedHash(balance)
	fmt.Println(balance.Hash, ":", hashedBalance)
	if balance.Hash != hashedBalance {
		return false, message.ErrInvalidBalance
	}
	filter := helpers.Map{
		"balance_id": balance.Id,
	}
	sort := "sequence:desc"

	balanceHistory, err := c.repo.GetBalanceHistory(ctx, filter, sort, 10)
	var balanceHistoryFlip []*models.BalanceHistory
	for i := len(balanceHistory) - 1; i >= 0; i-- {
		balanceHistoryFlip = append(balanceHistoryFlip, balanceHistory[i])
	}
	if err != nil {
		return false, err
	}
	if len(balanceHistory) > 0 {
		hasHistory = true
	}
	var prevHash = ""
	for _, history := range balanceHistoryFlip {
		_, walletHistoryHash := helpers.GetEntityComputedHash(history)
		if prevHash == "" {
			prevHash = history.PreviousHash
		}
		if history.Hash != walletHistoryHash {
			return false, nil
		}

		if prevHash != history.PreviousHash {
			return false, nil
		}
		prevHash = history.Hash
	}

	if hashedBalance != "" {
		return prevHash == hashedBalance, nil
	}

	return hasHistory, nil
}

func (c *Core) GetBalanceByID(ctx context.Context, balanceId uuid.UUID) (*models.Balance, error) {
	return c.repo.GetBalanceById(ctx, balanceId)
}

func (c *Core) DebitBalanceToGl(ctx context.Context, balanceId, transactionId uuid.UUID, glSplit []models.GlAccountSplit, amount models.BigFloat) (*models.BalanceTxnResponse, error) {
	balance, err := c.findAndVerifyBalance(ctx, balanceId, 10)
	if err != nil {
		return nil, err
	}

	// check for insufficient balance
	if balance.AvailableBalance.Cmp(amount.Float) > 1 {
		return nil, message.ErrInsufficientBalance
	}

	// decrement balance and update wallet ledger
	latest, err := c.repo.UpdateBalanceLedger(ctx, balanceId, balance.DecrementBalance(amount, transactionId))
	if err != nil {
		return nil, err
	}

	// update gls
	go func() {
		for _, gl := range glSplit {
			//increment gl
			_, err := c.repo.UpdateBalanceLedger(ctx, gl.Balance.Id, gl.Balance.IncrementBalance(gl.Amount, transactionId))
			if err != nil {
				c.log.Debug("Error updating gl balance : %v", err)
			}
		}
	}()

	return latest, nil
}

func (c *Core) CreditBalanceFromGl(ctx context.Context, balanceId, transactionId uuid.UUID, glSplit []models.GlAccountSplit, amount models.BigFloat) (*models.BalanceTxnResponse, error) {
	balance, err := c.findAndVerifyBalance(ctx, balanceId, 10)
	if err != nil {
		return nil, err
	}

	// increment balance
	response, err := c.repo.UpdateBalanceLedger(ctx, balanceId, balance.IncrementBalance(amount, transactionId))
	if err != nil {
		return nil, err
	}
	// update gls
	go func() {
		for _, gl := range glSplit {
			// decrement gl
			_, err := c.repo.UpdateBalanceLedger(ctx, gl.Balance.Id, gl.Balance.DecrementBalance(gl.Amount, transactionId))
			if err != nil {
				c.log.Debug("Error updating gl balance : %v", err)
			}
		}
	}()

	return response, nil
}
func (c *Core) BalanceToBalanceTransfer(ctx context.Context, debitTxnId, debitBalanceId, creditBalanceId uuid.UUID, amount models.BigFloat, creditTxn *models.Transaction) (*models.BalanceTxnResponse, error) {
	debitBalance, err := c.findAndVerifyBalance(ctx, debitBalanceId, 10)
	if err != nil {
		c.log.Debug(">>>>>> debitBalance - findAndVerifyBalance error: %v ", err)
		return nil, message.ErrInvalidBalance
	}

	// check for insufficient balance
	if debitBalance.AvailableBalance.Cmp(amount.Float) > 1 {
		return nil, message.ErrInsufficientBalance
	}

	creditBalance, err := c.findAndVerifyBalance(ctx, creditBalanceId, 10)
	if err != nil {
		c.log.Debug(">>>>>> creditBalance - findAndVerifyBalance error: %v ", err)
		return nil, message.ErrInvalidBalance
	}

	response, err := c.repo.UpdateBalanceLedger(ctx, debitBalanceId, debitBalance.DecrementBalance(amount, debitTxnId))
	if err != nil {
		c.log.Debug(">>>>>> debitBalance - UpdateBalanceLedger error: %v ", err)
		return nil, message.ErrInvalidSystemError
	}
	response, err = c.repo.UpdateBalanceLedger(ctx, creditBalanceId, creditBalance.IncrementBalance(amount, creditTxn.Id))
	if err != nil {
		c.log.Debug(">>>>>> creditBalance - UpdateBalanceLedger error: %v ", err)
		return nil, message.ErrInvalidSystemError
	}

	return response, nil

}
func (c *Core) DebitBalanceToLien(ctx context.Context, balanceId uuid.UUID, transaction *models.Transaction, amount float64) (*models.BalanceTxnResponse, error) {
	balance, err := c.findAndVerifyBalance(ctx, balanceId, 10)
	if err != nil {
		return nil, err
	}

	bigAmount := models.BigFloat{}
	bigAmount.SetFloat(amount)
	// check for insufficient balance
	if balance.AvailableBalance.Cmp(bigAmount.Float) > 1 {
		return nil, message.ErrInsufficientBalance
	}

	// decrement balance and place on lien
	balanceFields := balance.DecrementBalance(bigAmount, transaction.Id)
	balanceFields["locked_amount"], _ = new(big.Float).Add(balance.LockedAmount.Float, bigAmount.Float).Float64()
	balanceFields["mode"] = constants.TransactionModePlaceLien.ToString()

	balance.GetBalanceUpdate()
	resp, err := c.repo.UpdateBalanceLedger(ctx, balanceId, balanceFields)
	if err != nil {
		return nil, err
	}

	// create lien
	lien := models.Lien{
		BalanceId:     balance.Id,
		TransactionId: transaction.Id,
		LienAmount:    bigAmount,
		Currency:      transaction.FromCurrency,
		Status:        constants.TransactionStatusNew.ToString(),
	}

	if _, err = c.repo.CreateLien(ctx, &lien); err != nil {
		return nil, err
	}

	return resp, nil
}

// func (c *Core) ReverseLienToBalance(ctx context.Context, balanceId uuid.UUID, tranx *models.Transaction) (*models.BalanceTxnResponse, error) {
// 	totalAmount := tranx.Amount + tranx.Fee

// 	balance, err := c.FindAndVerifyBalance(ctx, balanceId, 10)
// 	if err != nil {
// 		return nil, err
// 	}
// 	// get lien
// 	lien, err := c.repo.GetLien(ctx, helpers.Map{"balance_id": balanceId, "transaction_id": tranx.Id})
// 	if err != nil && err != message.ErrLienNotFound {
// 		return nil, err
// 	}

// 	if lien == nil {
// 		return nil, errors.New("lien not found")
// 	}

// 	if lien.LienAmount != totalAmount || helpers.PointerToInt64(balance.LockedAmount) < totalAmount {
// 		return nil, errors.New("invalid lien amount")
// 	}

// 	// increment balance and from lien
// 	balance = c.incrementBalance(balance, totalAmount, tranx.Id)
// 	balance.LockedAmount = helpers.Int64ToPointer(helpers.PointerToInt64(balance.LockedAmount) - totalAmount)
// 	balance.Mode = models.TransactionMode.ReverseLien

// 	mainBalance, mainBalanceHistory := c.getBalanceHistory(balance)

// 	resp, err := c.repo.UpdateBalanceLedger(ctx, mainBalance, mainBalanceHistory)
// 	if err != nil {
// 		return nil, err
// 	}

// 	// update lien status
// 	err = c.repo.UpdateLienStatus(ctx, lien.Id, models.Status.Processed)
// 	if err != nil {
// 		return nil, err
// 	}
// 	return resp, nil
// }

// func (c *Core) DebitLienToGl(ctx context.Context, balanceId uuid.UUID, tranx *models.Transaction, glSplit []*models.GlAccountSplit) (*models.BalanceTxnResponse, error) {
// 	var totalSplitAmount int64
// 	totalAmount := tranx.Amount + tranx.Fee

// 	for i := 0; i < len(glSplit); i++ {
// 		totalSplitAmount += glSplit[i].Amount
// 	}

// 	// get balance
// 	balance, err := c.FindAndVerifyBalance(ctx, balanceId, 10)
// 	if err != nil {
// 		return nil, err
// 	}
// 	// get lien
// 	lien, err := c.repo.GetLien(ctx, helpers.Map{"balance_id": balanceId, "transaction_id": tranx.Id})
// 	if err != nil {
// 		return nil, err
// 	}

// 	if lien.LienAmount != totalAmount || helpers.PointerToInt64(balance.LockedAmount) < totalAmount || totalAmount != totalSplitAmount {
// 		return nil, errors.New("invalid lien amount")
// 	}

// 	balance.ChangeAmount = -totalAmount
// 	balance.LockedAmount = helpers.Int64ToPointer(helpers.PointerToInt64(balance.LockedAmount) - totalAmount)
// 	balance.Mode = models.TransactionMode.DebitLien
// 	balance.TransactionId = &tranx.Id
// 	balance.TxnTime = time.Now()
// 	balance.UpdatedAt = time.Now()

// 	mainBalance, mainBalanceHistory := c.getBalanceHistory(balance)
// 	resp, err := c.repo.UpdateBalanceLedger(ctx, mainBalance, mainBalanceHistory)
// 	if err != nil {
// 		return nil, err
// 	}

// 	// update gls
// 	for _, gl := range glSplit {
// 		glBalance := c.incrementBalance(&gl.Balance, gl.Amount, tranx.Id)
// 		newGlBalance, newGlBalanceHistory := c.getBalanceHistory(glBalance)

// 		_, err := c.repo.UpdateBalanceLedger(ctx, newGlBalance, newGlBalanceHistory)
// 		if err != nil {
// 			return nil, err
// 		}
// 	}

// 	// update lien status
// 	err = c.repo.UpdateLienStatus(ctx, lien.Id, models.Status.Processed)
// 	if err != nil {
// 		return nil, err
// 	}
// 	return resp, nil
// }

func (c *Core) lockBalance(ctx context.Context, balanceId uuid.UUID) (string, error) {
	key := fmt.Sprintf("%s:%s", constant.RedisKeyBalanceLock, balanceId.String())
	lockKey := helpers.GenerateUniqueReferenceId(32)
	duration, _ := time.ParseDuration("3m") // 3 min

	return lockKey, c.redisService.Set(ctx, key, lockKey, duration)
}
func (c *Core) balanceIsLocked(ctx context.Context, balanceId uuid.UUID, lockKey string) bool {
	savedLock := c.redisService.GetValue(ctx, fmt.Sprintf("%s:%s", constant.RedisKeyBalanceLock, balanceId.String()))
	return savedLock == lockKey
}
func (c *Core) unlockBalance(ctx context.Context, balanceId uuid.UUID) error {
	return c.redisService.Delete(ctx, fmt.Sprintf("%s:%s", constant.RedisKeyBalanceLock, balanceId.String()))
}
