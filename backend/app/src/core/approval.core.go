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
	_, err := c.repo.CreateApproval(ctx, newApproval)
	return err
}
