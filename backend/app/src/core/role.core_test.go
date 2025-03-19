package core

import (
	"context"
	"testing"

	"backend.app/fake"
	"backend.app/src/common/message"
	"backend.app/src/dtos"
	mock_repo "backend.app/src/repo/mock"
	"github.com/Vaulta-Inc/go-internals/common/constants"
	"github.com/Vaulta-Inc/go-internals/common/helpers"
	"github.com/Vaulta-Inc/go-internals/models"
	"github.com/golang/mock/gomock"
	"github.com/google/uuid"
	"github.com/stretchr/testify/require"
)

func TestCreateRole(t *testing.T) {
	mockCtrl := gomock.NewController(t)
	defer mockCtrl.Finish()

	fakeCreateRoleDto1 := fake.FakeCreateRoleDto("operations", []constants.Permission{constants.PermissionRolesCreate, constants.PermissionRolesAll})

	var permissions []string
	for i := 0; i < len(fakeCreateRoleDto1.Permissions); i++ {
		permissions = append(permissions, string(fakeCreateRoleDto1.Permissions[i]))
	}

	fakeSource := fake.GetFakeSource()

	fakeRole1 := fake.FakeRole(fakeCreateRoleDto1.Name, permissions)
	fakeActor := fake.CreateUser("tunde@usevaulta.com", "Babatunde", "Dada")
	fakeAuditlog := fake.CreateAuditLog(constants.AuditActionRoleCreated, "role", fakeRole1.Id, fakeSource, fakeRole1)

	var testCases = []struct {
		name             string
		toError          bool
		input            *dtos.CreateRoleDto
		role             *models.Role
		slugCheckReturns *models.Role
		err              error
	}{
		{
			name:             "Create Role Successfully",
			toError:          false,
			input:            fakeCreateRoleDto1,
			slugCheckReturns: nil,
			role:             fakeRole1,
			err:              nil,
		},
		{
			name:             "Could Not Create Role Successfully",
			toError:          true,
			input:            fakeCreateRoleDto1,
			slugCheckReturns: fakeRole1,
			role:             fakeRole1,
			err:              message.ErrRoleWithSlugExists,
		},
	}

	ctx := context.Background()
	mockRepo := mock_repo.NewMockOperations(mockCtrl)

	testCore := &Core{
		repo: mockRepo,
	}

	// run test cases
	for _, testCase := range testCases {
		mockRepo.EXPECT().GetRole(ctx, helpers.Map{"slug": testCase.role.Slug}).Return(testCase.slugCheckReturns, nil).Times(1)
		if testCase.slugCheckReturns == nil {
			mockRepo.EXPECT().CreateRole(ctx, testCase.role).Return(testCase.role, nil).Times(1)
			mockRepo.EXPECT().CreateAuditLog(ctx, fakeAuditlog).Return(nil, nil).Times(1)
		}
		result := testCore.CreateRole(ctx, testCase.input, fakeActor, fakeSource)

		require.Equal(t, result.Error, testCase.err)

		if !testCase.toError {
			require.NoError(t, result.Error)
			require.Equal(t, result.Data.(*models.Role), testCase.role)
		}

	}
}

func TestGetSingleRole(t *testing.T) {
	mockCtrl := gomock.NewController(t)
	defer mockCtrl.Finish()

	roleId := uuid.New()
	fakeRole1 := fake.FakeRole("customer service", []string{"transactions.*"})
	fakeRole1.Id = roleId

	var testCases = []struct {
		name    string
		toError bool
		roleId  uuid.UUID
		role    *models.Role
		err     error
	}{
		{
			name:    "Gets Role Successfully",
			toError: false,
			roleId:  roleId,
			role:    fakeRole1,
			err:     nil,
		},
		{
			name:    "Could not get Role Successfully",
			toError: true,
			roleId:  uuid.New(),
			role:    nil,
			err:     message.ErrRoleNotFound,
		},
	}

	ctx := context.Background()
	mockRepo := mock_repo.NewMockOperations(mockCtrl)

	testCore := &Core{
		repo: mockRepo,
	}

	// run test cases
	for _, testCase := range testCases {
		mockRepo.EXPECT().GetRole(ctx, helpers.Map{"id": testCase.roleId}).Return(testCase.role, testCase.err).Times(1)

		result := testCore.GetSingleRole(ctx, testCase.roleId)

		require.Equal(t, result.Error, testCase.err)

		if !testCase.toError {
			require.Equal(t, result.Data.(*models.Role), testCase.role)
			require.NoError(t, result.Error)
		}
	}

}
