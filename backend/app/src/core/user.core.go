package core

import (
	"context"
	"fmt"

	"backend.app/src/common/message"
	"backend.app/src/services/upload"
	"github.com/Vaulta-Inc/go-internals/common/constants"
	"github.com/Vaulta-Inc/go-internals/common/helpers"

	"github.com/Vaulta-Inc/go-internals/models"

	"github.com/google/uuid"
)

// UpdatePersonalInformation updates user information
func (c *Core) UpdatePersonalInformation(ctx context.Context, data *models.UpdatePersonalInfoDto, user *models.User) error {
	// ensure phone is unique
	userWithPhone, err := c.repo.GetSingleUser(ctx, helpers.Map{"phone": data.Phone})
	if err != nil && err != message.ErrUserNotFound {
		return err
	}
	if userWithPhone != nil {
		return fmt.Errorf("user with phone number %s already exists", data.Phone)
	}

	dob := helpers.StringToDate(data.DateOfBirth, "2006-01-02")
	updateKyc := user.Kyc
	updateKyc.Address = models.Address{
		State:          data.State,
		CountryCode:    data.Country,
		AddressLineOne: data.Address,
		City:           data.City,
		PostalCode:     data.PostalCode,
	}
	updateUser := &models.User{
		Phone:             data.Phone,
		Gender:            string(data.Gender),
		DateOfBirth:       &dob,
		RegistrationLevel: 1,
		Kyc:               updateKyc,
	}
	return c.repo.UpdateUserByID(ctx, user.Id, updateUser)
}

func (c *Core) Agreement(ctx context.Context, userId uuid.UUID) error {
	return c.repo.UpdateUserByID(ctx, userId, &models.User{TermsAgreed: true})
}

func (c *Core) AddPin(ctx context.Context, data *models.AddPinDto, user *models.User) error {
	// validate password
	if isValid := helpers.CompareHash(user.PasswordHash, data.Password); !isValid {
		return message.ErrIncorrectPassword
	}

	update := &models.User{
		PinHash: helpers.Hash(data.Pin),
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
		ProfilePicture: profilePix,
	}

	return c.repo.UpdateUserByID(ctx, user.Id, update)

}
