package postgresdb

import (
	"fmt"
	"time"

	"github.com/rs/zerolog/log"
	pgd "gorm.io/driver/postgres"
	"gorm.io/gorm"

	"backend.app/config"
)

const (
	_defaultMaxPoolSize  = 1
	_defaultConnAttempts = 10
	_defaultConnTimeout  = time.Second
)

// Postgres The Posgres Database Object
type Postgres struct {
	maxPoolSize  int
	connAttempts int
	connTimeout  time.Duration

	BusinessDb *gorm.DB
}

// ConnectPostgresDB The connection to the posgres DB function
func ConnectPostgresDB(config *config.ConfigType) *gorm.DB {
	pg := &Postgres{
		maxPoolSize:  _defaultMaxPoolSize,
		connAttempts: _defaultConnAttempts,
		connTimeout:  _defaultConnTimeout,
	}
	var err error
	dialect := pgd.Open(fmt.Sprintf("host=%s port=%s user=%s dbname=%s password=%s TimeZone=Africa/Lagos",
		config.PGHost,
		config.PGPort,
		config.PGUser,
		config.PGBusinessDatabase,
		config.PGPassword,
	))

	for pg.connAttempts > 0 {
		pg.BusinessDb, err = gorm.Open(dialect, &gorm.Config{})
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

	return pg.BusinessDb
}

// Option The PostgresDB option fuction
type Option func(*Postgres)

// MaxPoolSize The  maximum pool size function
func MaxPoolSize(size int) Option {
	return func(c *Postgres) {
		c.maxPoolSize = size
	}
}

// ConnAttempts The connection attempts counter fuction
func ConnAttempts(attempts int) Option {
	return func(c *Postgres) {
		c.connAttempts = attempts
	}
}

// ConnTimeout The connection timeout fuction
func ConnTimeout(timeout time.Duration) Option {
	return func(c *Postgres) {
		c.connTimeout = timeout
	}
}
