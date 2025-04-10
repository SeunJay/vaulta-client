package fake

import (
	"encoding/json"
	"time"

	"backend.app/src/common/constant"
	"backend.app/src/dtos"
	"github.com/Vaulta-Inc/go-internals/common/constants"
	"github.com/Vaulta-Inc/go-internals/common/helpers"
	"github.com/Vaulta-Inc/go-internals/models"
	"github.com/google/uuid"
)

// FakeUser generates a test user
func FakeUser(email, password, lastName, firstName string) *models.User {
	pass := helpers.Hash(password)
	return &models.User{
		Id:           uuid.New(),
		Email:        email,
		PasswordHash: &pass,
		LastName:     lastName,
		FirstName:    firstName,
		Status:       constant.UserStatusActive.ToString(),
		CreatedAt:    time.Now().UTC(),
		UpdatedAt:    time.Now().UTC(),
	}
}

// FakeSignupDto generates a fake sign up DTO
func FakeSignupDto(email, password, lastName, firstName string) *dtos.SignUpDto {
	return &dtos.SignUpDto{
		Email:     email,
		Password:  password,
		FirstName: firstName,
		LastName:  lastName,
	}
}

func CreateAuditLog(action constants.AuditAction, objectRef string, objectId uuid.UUID, source *models.AuditSource, object any) *models.AuditLog {
	data, _ := json.Marshal(object)

	return &models.AuditLog{
		ActorId:   uuid.New(),
		ActorRole: "super-admin",
		Action:    string(action),
		ObjectRef: objectRef,
		ObjectId:  objectId,
		LogData:   json.RawMessage(data),
		IpAddress: source.IpAddress,
		Device:    source.Device,
	}
}

func CreateUser(email, firstName, lastName string) *models.User {
	return &models.User{
		Id:        uuid.New(),
		Email:     email,
		LastName:  lastName,
		FirstName: firstName,
		Status:    "active",
	}
}

func GetFakeSource() *models.AuditSource {
	return &models.AuditSource{
		IpAddress: "10.0.0.1",
		Device:    "Dell Laptop",
	}
}
