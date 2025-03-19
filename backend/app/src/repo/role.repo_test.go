package repo

import (
	"context"
	"regexp"

	"backend.app/fake"
	"github.com/DATA-DOG/go-sqlmock"
	"github.com/Vaulta-Inc/go-internals/common/helpers"
	"github.com/Vaulta-Inc/go-internals/models"
	"github.com/google/uuid"
	"github.com/stretchr/testify/require"
)

var roleTableColumns = []string{"name", "slug", "permissions", "created_at", "updated_at", "id"}

func (s *Suite) TestCreateRole() {
	s.SetupSuite()
	testRole := fake.FakeRole("operations", []string{"role.*", "role.create"})
	roleId := uuid.New()
	s.mock.ExpectBegin()
	s.mock.ExpectQuery(regexp.QuoteMeta(`INSERT INTO "roles" ("name","slug","permissions","created_at","updated_at","deleted_at")
	 VALUES ($1,$2,$3,$4,$5,$6)`)).
		WithArgs(testRole.Name, testRole.Slug, testRole.Permissions, Anytime{}, Anytime{}, testRole.DeletedAt).
		WillReturnRows(
			sqlmock.NewRows([]string{"id"}).
				AddRow(roleId),
		)
	s.mock.ExpectCommit()

	retRole, err := s.repo.CreateRole(context.Background(), testRole)

	require.NoError(s.T(), err)
	require.Equal(s.T(), retRole, testRole)
}

func (s *Suite) TestGetRole() {
	s.SetupSuite()
	testRole := fake.FakeRole("operations", []string{"role.*", "role.create"})
	testRole.Id = uuid.New()
	s.mock.ExpectQuery(regexp.QuoteMeta(
		`SELECT * FROM "roles" WHERE "id" = $1`)).
		WithArgs(testRole.Id).
		WillReturnRows(sqlmock.NewRows(roleTableColumns).
			AddRow(testRole.Name, testRole.Slug, testRole.Permissions, testRole.CreatedAt, testRole.UpdatedAt, testRole.Id))

	retRole, err := s.repo.GetRole(context.Background(), helpers.Map{"id": testRole.Id})

	require.NoError(s.T(), err)
	require.Equal(s.T(), retRole, testRole)

}

func (s *Suite) TestUpdateRoleByID() {
	s.SetupSuite()
	roleId := uuid.New()
	testRole := &models.Role{Name: "customer service", Slug: "customer-service"}
	var err error
	s.mock.ExpectBegin()
	s.mock.ExpectExec(regexp.QuoteMeta(
		`UPDATE "roles" SET "name"=$1,"slug"=$2,"updated_at"=$3 WHERE "id" = $4`)).
		WillReturnResult(sqlmock.NewResult(1, 1)).
		WithArgs(testRole.Name, testRole.Slug, Anytime{}, roleId).
		WillReturnError(err)
	s.mock.ExpectCommit()
	err = s.repo.UpdateRoleByID(context.Background(), roleId, testRole)

	require.NoError(s.T(), err)

}

func (s *Suite) TestDeleteRole() {
	s.SetupSuite()
	roleId := uuid.New()
	testRole := &models.Role{Id: roleId}
	var err error
	s.mock.ExpectBegin()
	s.mock.ExpectExec(regexp.QuoteMeta(
		`DELETE FROM "roles" WHERE "roles"."id" = $1`)).
		WillReturnResult(sqlmock.NewResult(1, 1)).
		WithArgs(roleId).
		WillReturnError(err)
	s.mock.ExpectCommit()
	err = s.repo.DeleteRole(context.Background(), testRole)

	require.NoError(s.T(), err)

}
