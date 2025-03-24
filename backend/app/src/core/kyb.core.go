package core

import (
	"context"

	"backend.app/src/dtos"
)

func (c *Core) ProcessBiometricsVerificationCompleted(ctx context.Context, event *dtos.MetaMapBiometricsVerificationDto) error {
	// ensure age is above set minimum
	// ensure face match is 100%
	// ensure user is not on AML watch list
	// get biometrics user
	// update biometrics user
	// update business
	// send email to user

	return nil
}
