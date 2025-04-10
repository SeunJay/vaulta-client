package response

import (
	"net/http"

	"github.com/Vaulta-Inc/go-internals/common/constants"
)

// Response is the http request response object
type Response struct {
	Code    int                  `json:"-"`
	Message string               `json:"message,omitempty"`
	Status  constants.HttpStatus `json:"status"`
	Data    interface{}          `json:"data,omitempty"`
	Error   error                `json:"-"`
	Err     string               `json:"error,omitempty"`
}

// BadRequest is the function that handles bad request error in the system
func BadRequest(err error, status ...constants.HttpStatus) *Response {
	httpStatus := constants.HttpStatusBadRequest
	if len(status) > 0 {
		httpStatus = status[0]
	}
	return failure(http.StatusBadRequest, err.Error(), httpStatus, err)
}

// Unauthorized is the function that handles umauthorized error
func Unauthorized(err error, status ...constants.HttpStatus) *Response {
	httpStatus := constants.HttpStatusBadRequest
	if len(status) > 0 {
		httpStatus = status[0]
	}
	return failure(http.StatusUnauthorized, err.Error(), httpStatus, err)
}

// TooManyRequests is the function that handles too many requests error
func TooManyRequests(err error, status ...constants.HttpStatus) *Response {
	httpStatus := constants.HttpStatusBadRequest
	if len(status) > 0 {
		httpStatus = status[0]
	}
	return failure(http.StatusTooManyRequests, err.Error(), httpStatus, err)
}

// ServerError is the function that handles the server error
func ServerError(err error, status ...constants.HttpStatus) *Response {
	httpStatus := constants.HttpStatusServerError
	if len(status) > 0 {
		httpStatus = status[0]
	}
	return failure(http.StatusInternalServerError, err.Error(), httpStatus, err)
}

// Success returns a succesful reponse with status 200 OK
func Success(message string, data interface{}) *Response {
	return success(http.StatusOK, message, constants.HttpStatusSuccess, data)
}

// success handles a request success
func success(code int, message string, status constants.HttpStatus, data interface{}) *Response {
	obj := Response{
		Code:    code,
		Message: message,
		Status:  status,
	}
	if data != nil {
		obj.Data = data
	}
	return &obj
}

// failure handles a request failure
func failure(code int, message string, status constants.HttpStatus, err error) *Response {
	return &Response{
		Code:    code,
		Message: message,
		Status:  status,
		Error:   err,
		Err:     err.Error(),
	}
}
