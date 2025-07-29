package core

import (
	"backend.app/src/common/message"
	"context"
	"github.com/Vaulta-Inc/go-internals/common/constants"
	"github.com/Vaulta-Inc/go-internals/common/helpers"
	"github.com/Vaulta-Inc/go-internals/models"
	"github.com/Vaulta-Inc/go-internals/response"
	"github.com/google/uuid"
)

// validateProviderBalance validates provider balance
func (c *Core) validateProviderBalance(ctx context.Context, providerId, assetId string, amount models.BigFloat, provider constants.Provider) *response.Response {
	var numericBalance models.BigFloat
	switch provider {
	case constants.ProviderFireblocks:
		vaultAssetBalance, err := c.fireblocksService.GetVaultAssetBalance(ctx, providerId, assetId, uuid.NewString())
		if err != nil {
			return response.ServerError(err)
		}

		// convert to float64
		numericBalance = models.BigFloat{Float: helpers.GetBigFloatFromString(vaultAssetBalance.Available)}

	case constants.ProviderAnchor:
		anchorBalance, err := c.banking.Anchor.GetBalance(providerId)
		if err != nil {
			return response.ServerError(err)
		}
		numericBalance = models.BigFloat{Float: helpers.CreateNewBigFloat(float64(anchorBalance.AvailableBalance))}
	default:
		c.log.Error("provider not supported: ", provider)
		return response.BadRequest(message.ErrSomethingWentWrong)

	}

	// let's ensure there is sufficient balance
	if numericBalance.Float.Cmp(amount.Float) == -1 {
		c.log.Debug("insufficient balance ==> %s \t requested amount: %s", numericBalance.String(), amount.String())
		return response.ServerError(message.ErrSomethingWentWrong)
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
