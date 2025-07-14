package core

import (
	"context"
	"errors"

	"backend.app/src/common/constant"
	"backend.app/src/common/message"
	"backend.app/src/dtos"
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

func (c *Core) HandleVirtualNuban(ctx context.Context, event *banking.AnchorVirtualNubanDto) *response.Response {
	if event.Data.Type == banking.AnchorEventTypeVirtualNubanOpened.ToString() {
		return c.processAnchorVirtualNubanCreated(ctx, event)
	}
	c.log.Debug("Event Type : %s", event.Data.Type)
	return response.BadRequest(message.ErrEventTypeNotSupported)
}

func (c *Core) HandleAnchorPayments(ctx context.Context, event *banking.AnchorPaymentEventDto) *response.Response {
	c.log.Debug(">>>>>>>> EVENT TYPE : %v", event.Data)
	if event.Data.Type == banking.AnchorEventTypePaymentSettled.ToString() {
		return c.processAnchorPaymentReceived(ctx, event)
	}

	return response.BadRequest(message.ErrEventTypeNotSupported)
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

func (c *Core) HandleAnchorDocuments(ctx context.Context, event *banking.AnchorDocumentDto) *response.Response {
	c.log.Debug(">>>>>>>> EVENT TYPE : %v", event.Data)
	if event.Data.Type == banking.AnchorEventTypeDocumentApproved.ToString() {
		return c.processAnchorDocumentApproved(ctx, event)
	}
	if event.Data.Type == banking.AnchorEventTypeDocumentRejected.ToString() {
		return c.processAnchorDocumentApproved(ctx, event)
	}

	return response.BadRequest(message.ErrEventTypeNotSupported)
}

/*
{
  "data": {
    "id": "012345678901235-anc_et",
    "type": "customer.identification.approved",
    "attributes": {
      "createdAt": "2025-07-12T17:53:36.256835949"
    },
    "relationships": {
      "customer": {
        "data": {
          "id": "012345678901234-anc_bus_cst",
          "type": "BusinessCustomer"
        }
      }
    }
  },
  "included": []
}

{
  "data": {
    "id": "012345678901235-anc_et",
    "type": "document.approved",
    "relationships": {
		"document": {
			"data": {
			"id": "012345678901234-anc_bus_cst",
			"type": "CERTIFICATE_OF_INCORPORATION"
			}
      }
    }
  },
  "included": []
}

{
  "metadata": {
    "customer_id": "05bf605b-a0b3-4fdc-bbd8-aff1ab677793",
    "loan_type": "installment"
  }
}

TIN
CERTIFICATE_OF_INCORPORATION
CERTIFICATE_OF_BUSINESS_NAME
RC_NUMBER
BN_NUMBER
MEMORANDUM_OF_ASSOCIATION
FORM_CAC_2
FORM_CAC_3
FORM_CAC_7
FORM_CAC_1_1
FORM_CAC_BN_1
CAC_IT_1
CAC_IT_NUMBER
CAC_STATUS_REPORT
DRIVERS_LICENSE_FRONT
DRIVERS_LICENSE_BACK
VOTERS_CARD_FRONT
VOTERS_CARD_BACK
NATIONAL_ID_BACK
NATIONAL_ID_FRONT
NIN_SLIP_DOCUMENT
PASSPORT_DOCUMENT
INDIVIDUAL_IDENTIFICATION
OPERATING_LICENSE
CTC_OF_NOTICE_OF_SITUATION
PARTICULARS_OF_DIRECTORS
CERTIFICATE_OF_REGISTRATION
STATEMENT_OF_SHARE_CAPITAL
NEPZA_NUMBER
PAYMENT_COLLECTION_AUTHORIZATION_LETTER
OFFICIAL_GAZETTE GOVERNMENT_APPROVAL
COOPERATIVE_CERTIFICATE
CERTIFIED_APPLICATION_FORM
PROOF_OF_ADDRESS

*/
