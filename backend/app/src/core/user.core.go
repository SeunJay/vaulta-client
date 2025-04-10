package core

import (
	"context"

	"backend.app/src/common/message"
	"backend.app/src/services/upload"
	"github.com/Vaulta-Inc/go-internals/common/constants"
	"github.com/Vaulta-Inc/go-internals/common/helpers"

	"github.com/Vaulta-Inc/go-internals/models"
)

func (c *Core) AddPin(ctx context.Context, data *models.AddPinDto, user *models.User) error {
	// validate password
	if isValid := helpers.CompareHash(*user.PasswordHash, data.Password); !isValid {
		return message.ErrIncorrectPassword
	}
	pin := helpers.Hash(data.Pin)
	update := &models.User{
		PinHash: &pin,
	}
	if !user.PinExists {
		update.PinExists = true
	}
	return c.repo.UpdateUserByID(ctx, user.Id, update)
}

func (c *Core) UploadUserProfilePicture(ctx context.Context, data *models.UploadImageDto, user *models.User) error {
	maxFileSize := 1024 * 1024 * 2 // 2 MB
	attachmentKinds := []upload.AttachmentKind{upload.AttachmentKindImagePNG, upload.AttachmentKindImageJPEG, upload.AttachmentKindImageJPG}
	profilePix, err := c.uploadDocument(int64(maxFileSize), string(constants.DocumentKindProfilePicture), user.Id.String(), data.Image, attachmentKinds)
	if err != nil {
		return err
	}

	update := &models.User{
		ProfilePicture: profilePix.Url,
	}

	return c.repo.UpdateUserByID(ctx, user.Id, update)

}
