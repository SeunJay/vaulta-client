package core

import (
	"context"
	"errors"

	"backend.app/src/common/constants"
	"backend.app/src/dtos"
	"github.com/Vaulta-Inc/go-internals/response"
)

// HandleMetaMapVerification handles the meta map verification
func (c *Core) HandleMetaMapVerification(ctx context.Context, event *dtos.MetaMapVerificationDto) *response.Response {

	if event.EventName == constants.MetaMapEventVerificationCompleted.String() {
		return c.handleVerificationCompleted(ctx, event)
	}

	return response.BadRequest(errors.New("event not yet implemented"))
}

func (c *Core) handleVerificationCompleted(ctx context.Context, event *dtos.MetaMapVerificationDto) *response.Response {

	if event.FlowId == c.Config.MetaMapBioVerificationFlowId {
		// biometrics verification
		return c.processBiometricsVerificationVerified(ctx, event)
	}

	if event.FlowId == c.Config.MetaMapBusinessVerificationFlowId {
		// biometrics verification
		return c.processBiometricsVerificationVerified(ctx, event)
	}

	return response.BadRequest(errors.New("invalid flow id"))
}
