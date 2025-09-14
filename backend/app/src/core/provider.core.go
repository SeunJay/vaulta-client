package core

import (
	"context"

	"backend.app/src/common/message"
	"github.com/Vaulta-Inc/go-internals/common/constants"
	"github.com/Vaulta-Inc/go-internals/common/helpers"
	"github.com/Vaulta-Inc/go-internals/models"
	"github.com/Vaulta-Inc/go-internals/response"
	"github.com/google/uuid"
)

// validateProviderBalance validates provider balance
func (c *Core) validateProviderBalance(ctx context.Context, assetId string, amount models.BigFloat, provider constants.Provider) error {
	var numericBalance models.BigFloat
	switch provider {
	case constants.ProviderFireblocks:
		vaultAssetBalance, err := c.fireblocksService.GetVaultAssetBalance(ctx, c.Config.FireblocksVaultaProviderReference, assetId, uuid.NewString())
		if err != nil {
			return err
		}

		// convert to float64
		numericBalance = models.BigFloat{Float: helpers.GetBigFloatFromString(vaultAssetBalance.Available)}

	case constants.ProviderAnchor:
		anchorBalance, err := c.banking.Anchor.GetBalance(c.Config.AnchorVaultaMasterAccount)
		if err != nil {
			return err
		}
		numericBalance = models.BigFloat{Float: helpers.CreateNewBigFloat(float64(anchorBalance.AvailableBalance))}
	case constants.ProviderGlobus:
		globusBalance, err := c.banking.Globus.BalanceEnquiry(ctx, c.Config.GlobusVaultaAccount)
		if err != nil {
			return err
		}
		numericBalance = models.BigFloat{Float: helpers.CreateNewBigFloat(float64(globusBalance.Result.Balance * 100))} // convert to kobo
	default:
		c.log.Error("provider not supported: ", provider)
		return message.ErrSomethingWentWrong

	}

	// let's ensure there is sufficient balance
	if numericBalance.Float.Cmp(amount.Float) == -1 {
		c.log.Debug("insufficient balance ==> %s \t requested amount: %s", numericBalance.String(), amount.String())
		return message.ErrSomethingWentWrong
	}
	return nil
}

// validateFireblocksBalance validates Fireblocks internal balance
func (c *Core) validateFireblocksBalance(ctx context.Context, fireblocksProviderReference, assetId string, amount models.BigFloat) *response.Response {
	vaultAssetBalance, err := c.fireblocksService.GetVaultAssetBalance(ctx, fireblocksProviderReference, assetId, uuid.NewString())
	if err != nil {
		return response.ServerError(err)
	}

	// convert to float64
	numericVaultAssetBalance := models.BigFloat{Float: helpers.GetBigFloatFromString(vaultAssetBalance.Available)}

	// let's ensure there is sufficient balance
	if numericVaultAssetBalance.Float.Cmp(amount.Float) == -1 {
		c.log.Debug("insufficient vault account asset balance ==> %s \t requested amount: %s", numericVaultAssetBalance.String(), amount.String())
		return response.ServerError(message.ErrSomethingWentWrong)
	}
	return nil
}
