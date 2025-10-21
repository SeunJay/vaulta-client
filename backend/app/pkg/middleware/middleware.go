package middleware

import (
	"context"
	"errors"
	"fmt"
	"strings"

	"github.com/gin-gonic/gin"
	"github.com/google/uuid"

	"backend.app/config"
	"backend.app/database"
	"backend.app/src/common/constant"
	"backend.app/src/common/message"
	"backend.app/src/dtos"
	"backend.app/src/repo"
	"backend.app/src/services/tokenservice"
	"github.com/Vaulta-Inc/go-internals/common/constants"
	"github.com/Vaulta-Inc/go-internals/common/helpers"
	internalConfig "github.com/Vaulta-Inc/go-internals/config"
	"github.com/Vaulta-Inc/go-internals/logger"
	"github.com/Vaulta-Inc/go-internals/models"
	"github.com/Vaulta-Inc/go-internals/services/apikeyservice"
	"github.com/Vaulta-Inc/go-internals/services/redisservice"
)

const (
	authorizationHeader = "Authorization"
	authorizationBearer = "Bearer"
	apiKeyPrefix        = "sk"
)

// TokenMaker Interfaces which exposes all token related methods
type TokenMaker interface {
	CreateAuthRefreshTokens(ctx context.Context, user *models.User) (*dtos.AuthTokens, error)
	VerifyToken(token string) (*Payload, error)
}

// Middleware The middleware struct hold all dependencies needed by the middleware
type Middleware struct {
	Jwt           TokenMaker
	log           *logger.Logger
	db            *database.Database
	repo          repo.Operations
	config        *config.ConfigType
	tokenService  tokenservice.TokenOperations
	apiKeyService apikeyservice.ApiKeyService
	redis         redisservice.Redis
}

// NewMiddleware Instantiates the middleware
func NewMiddleware(db *database.Database, config *config.ConfigType, logger *logger.Logger) (*Middleware, error) {

	redis := redisservice.Redis{Client: db.RedisClient}
	jwt, err := NewJwtMaker(config, &redis)
	if err != nil {
		return nil, err
	}
	repo := repo.NewRepo(db, logger)
	tokenService := tokenservice.NewTokenService(&redis, repo, config)
	internalConfig := &internalConfig.Config{
		EncryptionKey: config.EncryptionKey,
		AppEnv:        config.AppEnv,
		Log:           logger,
	}
	apiKeyService := apikeyservice.NewApiKeyService(internalConfig)
	m := &Middleware{
		Jwt:           jwt,
		log:           logger,
		config:        config,
		db:            db,
		repo:          repo,
		tokenService:  tokenService,
		apiKeyService: apiKeyService,
		redis:         redis,
	}

	return m, nil
}

// JwtUserAuth hybrid middleware returns an authorized user
func (m *Middleware) JwtUserAuth(c *gin.Context) (*models.User, error) {
	verified, err := m.fetchPayloadFromContext(c)
	if err != nil {
		return nil, err
	}
	return m.getUserFromToken(c, verified, string(constants.RedisKeyAccessToken))
}

// JwtLogUserOut Logs user out of the system
func (m *Middleware) JwtLogUserOut(c *gin.Context) error {
	verified, err := m.fetchPayloadFromContext(c)
	if err != nil {
		return err
	}

	// remove auth from redis
	m.redis.Delete(c, fmt.Sprintf("%s:%s:%s", string(constants.RedisKeyAccessToken), verified.UserID, verified.ID))
	m.redis.Delete(c, fmt.Sprintf("%s:%s:%s", string(constants.RedisKeyRefreshToken), verified.UserID, verified.ID))

	return nil
}

// fetchPayloadFromContext Fetched the payload from the context
func (m *Middleware) fetchPayloadFromContext(c *gin.Context) (*Payload, error) {
	authorization := c.GetHeader(authorizationHeader)
	if len(authorization) < 1 {
		return nil, message.ErrInvalidToken
	}

	fields := strings.Fields(authorization)
	if len(fields) != 2 {
		return nil, message.ErrInvalidToken
	}

	verified, err := m.Jwt.VerifyToken(fields[1])
	if err != nil {
		return nil, err
	}

	return verified, nil
}

// JwtRefreshTokenAuth Authenticates the refresh token
func (m *Middleware) JwtRefreshTokenAuth(c *gin.Context, token string, redisKey string) (*models.User, error) {
	verified, err := m.Jwt.VerifyToken(token)
	if err != nil {
		return nil, err
	}

	return m.getUserFromToken(c, verified, redisKey)
}

// getUserFromToken Gets the user from a token
func (m *Middleware) getUserFromToken(ctx context.Context, verified *Payload, redisKey string) (*models.User, error) {
	id, err := uuid.Parse(verified.UserID)
	if err != nil {
		return nil, errors.New("invalid user id")
	}

	user, err := m.repo.GetSingleUser(ctx, helpers.Map{"id": id})
	if err != nil {
		return nil, err
	}

	if user.Status != string(constant.UserStatusActive) {
		return nil, message.ErrInactiveUser
	}

	// ensure token is valid on redis too
	if !m.redis.KeyExists(ctx, fmt.Sprintf("%s:%s:%s", redisKey, verified.UserID, verified.ID)) {
		return nil, message.ErrNoActiveSession
	}
	return user, nil
}

// StateTokenAuth Authenticates the state token
func (m *Middleware) StateTokenAuth(c *gin.Context) (*models.User, error) {
	stateToken := c.Query("stateToken")
	if len(stateToken) < 1 {
		return nil, message.ErrInvalidToken
	}
	decoded := m.tokenService.DecodeStateToken(stateToken)
	user, err := m.tokenService.ValidateStateToken(c, decoded)
	if err != nil {
		return nil, err
	}
	return user, nil
}

func (m *Middleware) AuthBusinessApiMiddleware(c *gin.Context) (*models.User, error) {
	header := c.GetHeader(authorizationHeader)
	if len(header) == 0 {
		return nil, message.ErrInvalidAuthorizationHeader
	}
	fields := strings.Fields(header)
	if len(fields) < 2 {
		return nil, message.ErrInvalidAuthorizationHeader
	}
	authorizationType := fields[0]
	requestKey := fields[1]

	if authorizationType != authorizationBearer || !strings.HasPrefix(requestKey, apiKeyPrefix) {
		return nil, message.ErrAuthorizationTypeNotSupported(authorizationType)
	}

	requestApiKey := m.fetchKey(requestKey)
	pad, key, err := m.apiKeyService.Decrypt(m.config.EncryptionKey, requestApiKey)
	if err != nil {
		m.log.Debug("AuthBusinessApiMiddleware: could not decrypt api key %v", err)
		return nil, message.ErrInvalidKey
	}

	apiKey, err := m.repo.GetApiKey(c, helpers.Map{"public_id": pad.PublicId})
	if err != nil {
		return nil, err
	}

	verified := m.apiKeyService.VerifyAPIKey(key, apiKey.Salt, apiKey.Hash)
	if !verified {
		m.log.Debug("AuthBusinessApiMiddleware: failed apikey verification")
		return nil, message.ErrInvalidApiKey
	}

	if apiKey.Status == constants.ApiKeyStatusInActive.String() {
		return nil, message.ErrInvalidKey
	}

	business, err := m.repo.GetBusiness(c, helpers.Map{"id": pad.EntityId})
	if err != nil {
		m.log.Debug("AuthBusinessApiMiddleware: failed fetching business: %v", err)
		return nil, err
	}

	// confirm that business has been activated
	if business.Status != constants.BusinessStatusActive.ToString() {
		return nil, message.ErrBusinessNotActive
	}

	// also get the api user
	user, err := m.repo.GetSingleUser(c, helpers.Map{"email": business.Email, "business_id": business.Id, "role": constant.UserRoleApiAccess.ToString(), "status": constant.UserStatusActive.ToString()})
	if err != nil {
		m.log.Debug("AuthBusinessApiMiddleware: failed fetching api user: %v", err)
		return nil, err
	}

	return user, nil
}

func (m *Middleware) fetchKey(requestKey string) string {
	var requestApiKey string
	appEnv := m.config.AppEnv
	prefix := fmt.Sprintf("%s_%s_", apiKeyPrefix, appEnv)
	switch {
	case strings.HasPrefix(requestKey, prefix):
		requestApiKey = strings.TrimPrefix(requestKey, prefix)
	case strings.HasPrefix(requestKey, prefix):
		requestApiKey = strings.TrimPrefix(requestKey, prefix)
	default:
		return ""
	}
	return requestApiKey
}
