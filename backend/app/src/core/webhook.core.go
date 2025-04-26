package core

import (
	"context"
	"errors"

	"backend.app/src/common/constant"
	"backend.app/src/dtos"
	"github.com/Vaulta-Inc/go-internals/response"
)

// HandleMetaMapVerification handles the meta map verification
func (c *Core) HandleMetaMapVerification(ctx context.Context, event *dtos.MetaMapVerificationDto) *response.Response {
	if event.EventName == constant.MetaMapEventVerificationInputCompleted.String() {
		return c.handleVerificationInputsCompleted(ctx, event)
	}

	if event.EventName == constant.MetaMapEventVerificationCompleted.String() {
		return c.handleVerificationCompleted(ctx, event)
	}

	return response.BadRequest(errors.New("event not yet implemented"))
}

// handleVerificationInputsCompleted handles the verification inputs completed step
func (c *Core) handleVerificationInputsCompleted(ctx context.Context, event *dtos.MetaMapVerificationDto) *response.Response {
	if event.FlowId == c.Config.MetaMapBioVerificationFlowId {
		// biometrics verification
		return c.processBiometricsVerificationInputsCompleted(ctx, event)
	}

	if event.FlowId == c.Config.MetaMapDirectorVerificationFlowId {
		// biometrics verification
		return c.processDirectorVerificationInputCompleted(ctx, event)
	}

	return response.BadRequest(errors.New("invalid flow id"))
}

func (c *Core) handleVerificationCompleted(ctx context.Context, event *dtos.MetaMapVerificationDto) *response.Response {

	if event.FlowId == c.Config.MetaMapBioVerificationFlowId {
		// biometrics verification
		return c.processBiometricsVerificationVerified(ctx, event)
	}

	if event.FlowId == c.Config.MetaMapDirectorVerificationFlowId {
		// biometrics verification
		return c.processDirectorVerificationVerified(ctx, event)
	}

	return response.BadRequest(errors.New("invalid flow id"))
}

// HandleFireBlockTransaction handles the fire blocks transactions
func (c *Core) HandleFireBlockTransaction(ctx context.Context, event *dtos.FireBlocksTransactionData) *response.Response {

	if event.EventType == constant.MetaMapEventVerificationCompleted.String() {
		//return c.handleVerificationCompleted(ctx, event)
	}

	return response.BadRequest(errors.New("event not yet implemented"))
}
