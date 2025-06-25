package postgresdb

import (
	"database/sql"
	"fmt"
	"time"

	"github.com/rs/zerolog/log"
	pgd "gorm.io/driver/postgres"
	"gorm.io/gorm"

	"backend.app/config"
)

const (
	_defaultMaxPoolSize  = 10
	_defaultConnAttempts = 10
	_defaultMaxOpenConn  = 100
	_defaultConnTimeout  = time.Second
)

// Postgres The Posgres Database Object
type Postgres struct {
	maxPoolSize        int
	maxOpenConnections int
	connAttempts       int
	connTimeout        time.Duration

	BusinessDb *gorm.DB
}

func NewPostgres() *Postgres {
	return &Postgres{
		maxPoolSize:        _defaultMaxPoolSize,
		connAttempts:       _defaultConnAttempts,
		maxOpenConnections: _defaultMaxOpenConn,
		connTimeout:        _defaultConnTimeout,
	}
}

// ConnectPostgresDB The connection to the postgres DB function
func ConnectBusinessDB(config *config.ConfigType) *gorm.DB {
	pg := NewPostgres()
	dialect := getBusinessDialect(config)
	pg.BusinessDb = setupDB(dialect, pg)

	return pg.BusinessDb
}

func getBusinessDialect(config *config.ConfigType) gorm.Dialector {
	return pgd.Open(fmt.Sprintf("host=%s port=%s user=%s dbname=%s password=%s TimeZone=Africa/Lagos",
		config.PGHost,
		config.PGPort,
		config.PGUser,
		config.PGBusinessDatabase,
		config.PGPassword,
	))
}

func monitorConnectionPool(sqlDB *sql.DB) {
	ticker := time.NewTicker(30 * time.Minute)
	defer ticker.Stop()

	for range ticker.C {
		stats := sqlDB.Stats()
		log.Printf(
			"Pool stats: InUse=%d Idle=%d WaitCount=%d WaitDuration=%v",
			stats.InUse,
			stats.Idle,
			stats.WaitCount,
			stats.WaitDuration,
		)
	}
}

func setupDB(dialect gorm.Dialector, pg *Postgres) *gorm.DB {
	var err error
	var db *gorm.DB

	for pg.connAttempts > 0 {
		db, err = gorm.Open(dialect, &gorm.Config{
			PrepareStmt: true, // Enable prepared statement caching
		})

		if err == nil {
			break
		}

		log.Printf("Postgres is trying to connect, attempts left: %d", pg.connAttempts)

		time.Sleep(pg.connTimeout)

		pg.connAttempts--
	}
	if err != nil {
		log.Fatal().Err(err)
		panic(err)
	}
	sqlDB, err := db.DB()
	if err != nil {
		log.Print("failed to get underlying sql.DB: %w", err)
	}

	// Connection pool settings
	sqlDB.SetMaxIdleConns(pg.maxPoolSize)        // Default is 2
	sqlDB.SetMaxOpenConns(pg.maxOpenConnections) // Default is 0 (unlimited)
	sqlDB.SetConnMaxLifetime(time.Hour)          // Default is 0 (connections reused forever)
	sqlDB.SetConnMaxIdleTime(30 * time.Minute)   // Default is 0 (connections idle forever)

	go monitorConnectionPool(sqlDB)

	return db
}

// Option The PostgresDB option function
type Option func(*Postgres)

// MaxPoolSize The  maximum pool size function
func MaxPoolSize(size int) Option {
	return func(c *Postgres) {
		c.maxPoolSize = size
	}
}

// ConnAttempts The connection attempts counter function
func ConnAttempts(attempts int) Option {
	return func(c *Postgres) {
		c.connAttempts = attempts
	}
}

// ConnTimeout The connection timeout function
func ConnTimeout(timeout time.Duration) Option {
	return func(c *Postgres) {
		c.connTimeout = timeout
	}
}

func CloseDB(db *gorm.DB) error {
	sqlDB, err := db.DB()
	if err != nil {
		return err
	}
	return sqlDB.Close()
}
