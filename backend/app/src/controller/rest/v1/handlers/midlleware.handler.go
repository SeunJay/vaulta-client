package handlers

import (
	"bytes"
	"encoding/json"
	"strings"
	"time"

	"backend.app/src/common/constant"
	"backend.app/src/common/message"
	"github.com/Vaulta-Inc/go-internals/common/constants"
	"github.com/Vaulta-Inc/go-internals/models"
	"github.com/Vaulta-Inc/go-internals/response"

	"github.com/gin-gonic/gin"
	"github.com/rs/zerolog/log"
	"golang.org/x/time/rate"
)

type ginHands struct {
	SerName    string
	Path       string
	Latency    time.Duration
	Method     string
	StatusCode int
	ClientIP   string
	MsgStr     string
}

// Middleware to check the rate limit.
func (h *Handler) RateLimiter() gin.HandlerFunc {
	return func(c *gin.Context) {
		// Define a rate limiter with 60 request per second and a burst of 5.
		var limiter = rate.NewLimiter(60, 5)
		if !limiter.Allow() {
			result := response.TooManyRequests(message.ErrTooManyRequests, constants.HttpStatusTooManyRequest)
			c.JSON(result.Code, result)
			c.Abort()
		}
		c.Next()
	}
}

// PermissionMiddleware the middleware to check if user has permission
func (h *Handler) PermissionMiddleware(permissions []constant.UserRole) gin.HandlerFunc {
	return func(c *gin.Context) {
		permMap := make(map[constant.UserRole]struct{})
		for i := 0; i < len(permissions); i++ {
			permMap[permissions[i]] = struct{}{}
		}
		var exists bool
		user := c.MustGet("authUser").(*models.User)

		_, ok := permMap[constant.UserRole(user.Role)]
		if ok || user.Role == string(constant.UserRoleAdmin) {
			exists = true
		}
		if !exists {
			result := response.Unauthorized(message.ErrAccessDenied, constants.HttpStatusAccessDenied)
			c.JSON(result.Code, result)
			c.Abort()
		}
		c.Next()
	}
}

// TransformInput transaforms selcted input
func (h *Handler) TransformInput() gin.HandlerFunc {
	return func(c *gin.Context) {
		// get request body and convert to json
		var input map[string]interface{}

		err := c.Bind(&input)
		if err != nil {
			//response.Failure(c, http.StatusBadRequest, message.ErrInvalidInput.Error(), err.Error())
			c.Abort()
		}

		// update fields
		if input["email"] != nil {
			input["email"] = strings.ToLower(input["email"].(string))
		}
		buffer := new(bytes.Buffer)
		json.NewEncoder(buffer).Encode(input)

		// update body
		//c.Request.Body = buffer.
		c.Next()
	}
}

// AuthenticatedUserMiddleware checks if admin is authenticated
func (h *Handler) AuthenticatedUserMiddleware() gin.HandlerFunc {
	// add the middleware function
	return func(c *gin.Context) {
		user, err := h.core.Middleware().JwtUserAuth(c)
		if err != nil {
			status := constants.HttpStatusInvalidToken
			if err != message.ErrInvalidToken {
				status = constants.HttpStatusTokenExpired
			}
			result := response.Unauthorized(message.ErrInvalidInput, status)
			c.JSON(result.Code, result)
			c.Abort()
		} else {
			c.Set("authUser", user)
		}
		c.Next()
	}
}

// StateTokenMiddleware checks if state token is valid
func (h *Handler) StateTokenMiddleware() gin.HandlerFunc {
	// add the middleware function
	return func(c *gin.Context) {
		user, err := h.core.Middleware().StateTokenAuth(c) // state token guard
		if err != nil {
			result := response.Unauthorized(message.ErrInvalidToken, constants.HttpStatusInvalidToken)
			c.JSON(result.Code, result)
			c.Abort()
		} else {
			c.Set("stateTokenUser", user)
		}
		c.Next()
	}

}

// @Tags Auth
// @Summary Logs a user out
// @Schemes
// @Description Logs a user out
// @Accept json
// @Produce json
// @Success 200 {object} response.Response "desc"
// @Router /auth/logout [put]
func (h *Handler) LogoutMiddleware() gin.HandlerFunc {
	// add the middleware function
	return func(c *gin.Context) {
		err := h.core.Middleware().JwtLogUserOut(c) //
		if err != nil {
			result := response.Unauthorized(message.ErrInvalidToken, constants.HttpStatusInvalidToken)
			c.JSON(result.Code, result)
			c.Abort()
		}
		result := response.Success(constants.LogOutSuccessful, nil)
		c.JSON(result.Code, result)
		c.Abort()
	}

}

// AuthenticatedAPIMiddleware checks if api user is authenticated
func (h *Handler) AuthenticatedAPIMiddleware() gin.HandlerFunc {
	// add the middleware function
	return func(c *gin.Context) {
		business, err := h.core.Middleware().AuthBusinessAPIMiddleware(c)
		if err != nil {
			h.log.Debug(">>>>>> AuthenticatedAPIMiddleware : %v", err)
			status := constants.HttpStatusInvalidToken
			if err != message.ErrInvalidToken {
				status = constants.HttpStatusTokenExpired
			}
			result := response.Unauthorized(message.ErrInvalidInput, status)
			c.JSON(result.Code, result)
			c.Abort()
		} else {
			c.Set("authBusiness", business)
		}
		c.Next()
	}
}

// JSONLogMiddleware logger middleware
func (h *Handler) JSONLogMiddleware(serName string, exclude []string) gin.HandlerFunc {
	return func(c *gin.Context) {
		t := time.Now()
		// before request
		path := c.Request.URL.Path
		raw := c.Request.URL.RawQuery
		c.Next()
		// after request
		var exists bool
		for i := 0; i < len(exclude); i++ {
			if exclude[i] == path {
				exists = true
				break
			}
		}
		if !exists {
			if raw != "" {
				path = path + "?" + raw
			}
			msg := c.Errors.String()
			if msg == "" {
				msg = "Request"
			}
			cData := &ginHands{
				SerName:    serName,
				Path:       path,
				Latency:    time.Since(t),
				Method:     c.Request.Method,
				StatusCode: c.Writer.Status(),
				ClientIP:   c.ClientIP(),
				MsgStr:     msg,
			}

			logSwitch(cData)
		}

	}
}

func logSwitch(data *ginHands) {
	switch {
	case data.StatusCode >= 400 && data.StatusCode < 500:
		{
			log.Warn().Str("ser_name", data.SerName).Str("method", data.Method).Str("path", data.Path).Dur("resp_time", data.Latency).Int("status", data.StatusCode).Str("client_ip", data.ClientIP).Msg(data.MsgStr)
		}
	case data.StatusCode >= 500:
		{
			log.Error().Str("ser_name", data.SerName).Str("method", data.Method).Str("path", data.Path).Dur("resp_time", data.Latency).Int("status", data.StatusCode).Str("client_ip", data.ClientIP).Msg(data.MsgStr)
		}
	default:
		log.Info().Str("ser_name", data.SerName).Str("method", data.Method).Str("path", data.Path).Dur("resp_time", data.Latency).Int("status", data.StatusCode).Str("client_ip", data.ClientIP).Msg(data.MsgStr)
	}
}
