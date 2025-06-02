package middleware

import (
	"context"
	"fmt"
	"time"

	"github.com/golang-jwt/jwt/v5"

	"backend.app/config"
	"backend.app/src/common/message"
	"backend.app/src/dtos"

	"github.com/Vaulta-Inc/go-internals/common/constants"
	"github.com/Vaulta-Inc/go-internals/common/helpers"
	"github.com/Vaulta-Inc/go-internals/models"
	"github.com/Vaulta-Inc/go-internals/services/redisservice"
)

type (
	// Payload The jwt payload object
	Payload struct {
		UserID string `json:"sub"`
		Email  string `json:"email"`
		jwt.RegisteredClaims
	}

	// JwtMaker The jwt maker struct
	JwtMaker struct {
		secretKey []byte
		config    *config.ConfigType
		redis     *redisservice.Redis
	}
)

// NewPayload Instantiates the jwt payload
func NewPayload(user *models.User, duration time.Duration) (*Payload, error) {
	payload := &Payload{
		user.Id.String(),
		user.Email,
		jwt.RegisteredClaims{
			ExpiresAt: jwt.NewNumericDate(time.Now().Add(duration)),
			IssuedAt:  jwt.NewNumericDate(time.Now()),
			ID:        helpers.GenerateRandomUppercase(26),
		},
	}
	return payload, nil
}

// Valid Validates the jwt token
func (p Payload) Valid() error {
	if time.Now().After(p.RegisteredClaims.ExpiresAt.Time) {
		return fmt.Errorf("token is expired")
	}
	return nil
}

// NewJwtMaker Instantiates the jwt maker
func NewJwtMaker(config *config.ConfigType, redis *redisservice.Redis) (TokenMaker, error) {
	return &JwtMaker{
		secretKey: []byte(config.JwtSecret),
		config:    config,
		redis:     redis,
	}, nil
}

// createToken Creates a new jwt token
func (j JwtMaker) createToken(ctx context.Context, user *models.User, duration time.Duration, redisKey string) (string, error) {
	payload, _ := NewPayload(user, duration)
	token := jwt.NewWithClaims(jwt.SigningMethodHS256, payload)

	// Create the JWT string
	tokenString, err := token.SignedString(j.secretKey)
	if err != nil {
		return "", err
	}
	// save token on redis
	j.redis.Set(ctx, fmt.Sprintf("%s:%s:%s", redisKey, payload.UserID, payload.RegisteredClaims.ID), "", duration)
	return tokenString, nil
}

// createAccessToken Creates the user's access token
func (j JwtMaker) createAccessToken(ctx context.Context, user *models.User) (string, error) {
	duration, _ := time.ParseDuration(j.config.JwtSecretExpiry)
	return j.createToken(ctx, user, duration, string(constants.RedisKeyAccessToken))
}

// createRefreshToken Creates the user's refresh token
func (j JwtMaker) createRefreshToken(ctx context.Context, user *models.User) (string, error) {
	duration, _ := time.ParseDuration("48h") // 1 month
	return j.createToken(ctx, user, duration, string(constants.RedisKeyRefreshToken))
}

// CreateAuthRefreshTokens Creates admin's both auth and refresh token
func (j JwtMaker) CreateAuthRefreshTokens(ctx context.Context, user *models.User) (*dtos.AuthTokens, error) {
	accessToken, err := j.createAccessToken(ctx, user)
	if err != nil {
		return nil, err
	}
	refreshToken, err := j.createRefreshToken(ctx, user)
	if err != nil {
		return nil, err
	}

	tokens := dtos.AuthTokens{
		AccessToken:  accessToken,
		RefreshToken: refreshToken,
	}

	return &tokens, nil
}

// VerifyToken Verifies the user's token
func (j JwtMaker) VerifyToken(tokenString string) (*Payload, error) {
	payload := Payload{}

	tkn, err := jwt.ParseWithClaims(tokenString, &payload, func(token *jwt.Token) (any, error) {
		return j.secretKey, nil
	})
	if err != nil {
		return nil, err
	}
	if !tkn.Valid {
		return nil, message.ErrInvalidToken
	}
	return &payload, nil
}
