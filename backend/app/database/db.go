package database

import (
	"testing"

	"github.com/DATA-DOG/go-sqlmock"
	"github.com/go-redis/redis/v8"
	"github.com/stretchr/testify/require"
	"gorm.io/gorm"

	"backend.app/config"
	gormsqlmock "backend.app/database/gorm_sql_mock"
	"backend.app/database/postgresdb"

	"backend.app/pkg/logger"
	"backend.app/src/services/redisservice"
)

// Database The object that holds all database connections
type Database struct {
	BusinessDb  *gorm.DB
	RedisClient *redis.Client
}

// ConnectDB The function that initiates all database connections
func ConnectDB(config *config.ConfigType, log *logger.Logger) Database {
	redis := redisservice.NewConnection(config)
	db := Database{
		RedisClient: redis.Client,
		BusinessDb:  postgresdb.ConnectPostgresDB(config),
	}
	return db
}

// GetTestRepo helper for tests/mock
// I expect our repo tests to use this helper going forward.
func GetTestRepo(t *testing.T) (sqlmock.Sqlmock, Database) {
	var (
		mock    sqlmock.Sqlmock
		db      *gorm.DB
		nexusDb *gorm.DB
		err     error
	)
	db, mock, err = gormsqlmock.New(gormsqlmock.Config{
		Config:     &gorm.Config{},
		DriverName: "postgres",
		DSN:        "mock",
	})
	require.NoError(t, err)
	nexusDb, mock, err = gormsqlmock.New(gormsqlmock.Config{
		Config:     &gorm.Config{},
		DriverName: "postgres",
		DSN:        "mock",
	})

	require.NoError(t, err)

	return mock, NewTestDB(db, nexusDb)
}

// NewTestDB created a new storage with just the database reference passed in
func NewTestDB(db, nexusDb *gorm.DB) Database {
	return Database{
		BusinessDb: db,
	}
}
