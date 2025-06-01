package repo

import (
	"database/sql/driver"
	"testing"
	"time"

	"github.com/DATA-DOG/go-sqlmock"
	"github.com/Vaulta-Inc/go-internals/logger"
	"github.com/stretchr/testify/suite"
	"gorm.io/gorm"

	"backend.app/database"
)

type Suite struct {
	suite.Suite
	DB   *gorm.DB
	repo Operations
	mock sqlmock.Sqlmock
}

type Anytime struct{}

func TestInit(t *testing.T) {
	suite.Run(t, new(Suite))

}

func (s *Suite) SetupSuite() {
	var db database.Database
	log := logger.New("debug")
	s.mock, db = database.GetTestRepo(s.T())

	s.repo = NewRepo(&db, log)
}

func (a Anytime) Match(v driver.Value) bool {
	_, ok := v.(time.Time)
	return ok
}
