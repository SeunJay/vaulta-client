package core

import (
	"context"
	"errors"

	"backend.app/src/common/constant"
	"backend.app/src/common/message"
	"backend.app/src/dtos"
	"github.com/Vaulta-Inc/go-internals/common/constants"
	"github.com/Vaulta-Inc/go-internals/integrations/banking"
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

	if event.EventName == constant.MetaMapEventVerificationExpired.String() {
		return c.handleVerificationExpired(ctx, event)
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

	return response.BadRequest(message.ErrInvalidFlowId)
}

// handleVerificationCompleted handles the verification completed step
func (c *Core) handleVerificationCompleted(ctx context.Context, event *dtos.MetaMapVerificationDto) *response.Response {

	if event.FlowId == c.Config.MetaMapBioVerificationFlowId {
		// biometrics verification
		return c.processBiometricsVerificationVerified(ctx, event)
	}

	if event.FlowId == c.Config.MetaMapDirectorVerificationFlowId {
		// biometrics verification
		return c.processDirectorVerificationVerified(ctx, event)
	}

	return response.BadRequest(message.ErrInvalidFlowId)
}

// handleVerificationExpired handles the verification expired step
func (c *Core) handleVerificationExpired(ctx context.Context, event *dtos.MetaMapVerificationDto) *response.Response {

	if event.FlowId == c.Config.MetaMapBioVerificationFlowId {
		// biometrics verification
		return c.processBiometricsVerificationExpired(ctx, event)
	}

	if event.FlowId == c.Config.MetaMapDirectorVerificationFlowId {
		// biometrics verification
		return c.processDirectorVerificationExpired(ctx, event)
	}

	return response.BadRequest(message.ErrInvalidFlowId)
}

// HandleVirtualNuban handles virtual nuban webhook
func (c *Core) HandleVirtualNuban(ctx context.Context, event *banking.AnchorVirtualNubanDto) *response.Response {
	if event.Data.Type == banking.AnchorEventTypeVirtualNubanOpened.ToString() {
		return c.processAnchorVirtualNubanCreated(ctx, event)
	}
	c.log.Debug("Event Type : %s", event.Data.Type)
	return response.BadRequest(message.ErrEventTypeNotSupported)
}

// HandleAnchorPayments handles the anchor payment webhooks
func (c *Core) HandleAnchorPayments(ctx context.Context, event *banking.AnchorPaymentEventDto) *response.Response {
	c.log.Debug(">>>>>>>> EVENT TYPE : %v", event.Data)
	if event.Data.Type == banking.AnchorEventTypePaymentSettled.ToString() {
		return c.processAnchorPaymentReceived(ctx, event)
	}

	return response.BadRequest(message.ErrEventTypeNotSupported)
}

func (c *Core) HandleGlobusPayments(ctx context.Context, event *banking.GlobusTransactionWebhookDto) *response.Response {
	c.log.Debug(">>>>>>>> EVENT TYPE : %v", event)
	return c.processGlobusPaymentReceived(ctx, event)
}

func (c *Core) HandleAnchorCustomers(ctx context.Context, event *banking.AnchorCustomerIdentification) *response.Response {
	c.log.Debug(">>>>>>>> EVENT TYPE : %v", event.Data)
	if event.Data.Type == banking.AnchorEventTypeCustomerIdAwaitingDoc.ToString() {
		return c.processCustomerIdentificationAwaitingDoc(ctx, event)
	}
	if event.Data.Type == banking.AnchorEventTypeCustomerIdApproved.ToString() {
		return c.processCustomerIdentificationApproved(ctx, event)
	}

	return response.BadRequest(message.ErrEventTypeNotSupported)
}

// HandleAnchorDocuments handles anchor document verification webhook
func (c *Core) HandleAnchorDocuments(ctx context.Context, event *banking.AnchorDocumentVerificationDto) *response.Response {
	c.log.Debug(">>>>>>>> EVENT TYPE : %v", event.Data)
	if event.Data.Type == banking.AnchorEventTypeDocumentApproved.ToString() {
		return c.processAnchorDocumentApproved(ctx, event, constants.HistoryStatusApproved.ToString())
	}
	if event.Data.Type == banking.AnchorEventTypeDocumentRejected.ToString() {
		return c.processAnchorDocumentApproved(ctx, event, constants.HistoryStatusDeclined.ToString())
	}

	return response.BadRequest(message.ErrEventTypeNotSupported)
}

// HandleWemaPayments handles wema payment webhook
func (c *Core) HandleWemaPayments(ctx context.Context, event *banking.WemaTransactionWebhookDto) *response.Response {
	c.log.Debug(">>>>>>>> WEMA PAYMENT DATA : %v", event)
	return c.processWemaPaymentReceived(ctx, event)
}
