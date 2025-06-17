package tokenservice

import (
	"context"
	"encoding/base64"
	"errors"
	"fmt"
	"strings"
	"time"

	"github.com/google/uuid"

	"backend.app/config"
	"backend.app/src/common/message"
	"backend.app/src/dtos"
	"backend.app/src/repo"

	"github.com/Vaulta-Inc/go-internals/common/constants"
	"github.com/Vaulta-Inc/go-internals/common/helpers"
	"github.com/Vaulta-Inc/go-internals/models"
	"github.com/Vaulta-Inc/go-internals/services/redisservice"
)

var defaultTtl = "1h"

type TokenService struct {
	redis  *redisservice.Redis
	repo   repo.Operations
	config *config.ConfigType
}

//go:generate mockgen -source tokenservice.go -destination ./mock/mock_token.go -package mock_token TokenOperations
type TokenOperations interface {
	SetToken(ctx context.Context, key string, ttl *time.Duration) string
	ValidateToken(ctx context.Context, key, token string) bool
	DecodeStateToken(stateToken string) dtos.DecodedStateToken
	SetStateToken(ctx context.Context, userID string, ttl *time.Duration, isMobileFriendly bool) string
	ValidateStateToken(ctx context.Context, decoded dtos.DecodedStateToken) (*models.User, error)
}

func NewTokenService(redis *redisservice.Redis, repo repo.Operations, config *config.ConfigType) TokenOperations {
	tokenService := TokenService{
		redis:  redis,
		repo:   repo,
		config: config,
	}
	return TokenOperations(&tokenService)
}

func (t *TokenService) SetToken(ctx context.Context, key string, ttl *time.Duration) string {
	if ttl == nil {
		d := helpers.GetDurationFromTimeString(defaultTtl)
		ttl = &d
	}
	code := helpers.GenerateRandomNumber(6)
	if t.config.AppEnv != "prod" {
		code = "123456"
	}
	// hash code
	codeHash := helpers.HashString(code)

	// send to redis
	err := t.redis.Set(ctx, key, codeHash, *ttl)
	fmt.Println("TOKEN ERR", err)
	return code
}

func (t *TokenService) ValidateToken(ctx context.Context, key, token string) bool {
	value := t.redis.GetValue(ctx, key) == helpers.HashString(token)
	// remove token
	t.redis.Delete(ctx, key)
	return value
}

func (t *TokenService) SetStateToken(ctx context.Context, userID string, ttl *time.Duration, isMobileFriendly bool) string {
	if ttl == nil {
		d := helpers.GetDurationFromTimeString(defaultTtl)
		ttl = &d
	}
	code := helpers.GenerateRandomNumber(6)
	if !isMobileFriendly {
		code = helpers.GenerateRandomByte(16)
	}
	// hash code
	codeHash := helpers.HashString(code)

	// send to redis
	t.redis.Set(ctx, fmt.Sprintf("%s:%s:%s", constants.RedisKeyDataAuthStateTokens, userID, codeHash), "", *ttl)

	strToReturn := fmt.Sprintf("%s:%s", userID, code)
	return base64.RawURLEncoding.EncodeToString([]byte(strToReturn))
}

func (t *TokenService) DecodeStateToken(stateToken string) dtos.DecodedStateToken {
	var decoded dtos.DecodedStateToken
	byteStr, _ := base64.RawURLEncoding.DecodeString(stateToken)
	splitted := strings.Split(string(byteStr), ":")
	if len(splitted) > 1 {
		decoded.UserID = splitted[0]
		decoded.Code = splitted[1]
	}
	return decoded
}

func (t *TokenService) ValidateStateToken(ctx context.Context, decoded dtos.DecodedStateToken) (*models.User, error) {
	key := fmt.Sprintf("%s:%s:%s", constants.RedisKeyDataAuthStateTokens, decoded.UserID, helpers.HashString(decoded.Code))
	value := t.redis.KeyExists(ctx, key)
	exists := value > 0
	// remove token
	t.redis.Delete(ctx, key)
	if !exists {
		return nil, message.ErrInvalidToken
	}

	id, err := uuid.Parse(decoded.UserID)
	if err != nil {
		return nil, errors.New("invalid user id")
	}
	admin, err := t.repo.GetSingleUser(ctx, helpers.Map{"id": id})
	if err != nil {
		return nil, err
	}
	return admin, nil
}
