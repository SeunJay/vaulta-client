package core

import (
	"context"

	"github.com/Vaulta-Inc/go-internals/common/constants"
	"github.com/Vaulta-Inc/go-internals/models"
	"github.com/google/uuid"
)

func (c *Core) createApproval(ctx context.Context, approvalType constants.ApprovalType, objectRef, requestedBy string, businessId, objectId uuid.UUID) error {
	newApproval := &models.Approval{
		BusinessId:  businessId,
		Type:        approvalType.ToString(),
		Status:      constants.ApprovalStatusPending.ToString(),
		ObjectRef:   objectRef,
		ObjectId:    objectId,
		RequestedBy: requestedBy,
	}
	approval, err := c.repo.CreateApproval(ctx, newApproval)
	if err != nil {
		return err
	}

	// create change history
	historyData := &models.ChangeHistory{
		BusinessId:  approval.BusinessId,
		ObjectRef:   "approval",
		ObjectId:    approval.Id,
		Status:      constants.HistoryStatusKYBSubmitted.ToString(),
		SubmittedBy: requestedBy,
	}

	if _, err = c.repo.CreateChangeHistory(ctx, historyData); err != nil {
		c.log.Debug(">>>>> ERROR Creating Change History: %v", err)
	}
	return nil
}
