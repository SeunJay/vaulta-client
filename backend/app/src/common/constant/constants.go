package constant

type (
	Color      string
	TokenTTL   string
	HttpStatus string
)

const (
	ColorOrange Color = "\033[33m"
	ColorReset  Color = "\033[0m"

	TokenTtlState TokenTTL = "72h"
	TokenTtlAuth  TokenTTL = "5m"
	TokenTtl30m   TokenTTL = "30m"
	TokenTtl720h  TokenTTL = "720h"

	HttpStatusBadRequest       HttpStatus = "bad-request"
	HttpStatusTooManyRequest   HttpStatus = "too-many-request"
	HttpStatusInvalidInput     HttpStatus = "invalid-input"
	HttpStatusServerError      HttpStatus = "server-error"
	HttpStatusSuucess          HttpStatus = "success"
	HttpStatusResourceNotFound HttpStatus = "ressource-not-found"
	HttpStatusTokenExpired     HttpStatus = "token-expired"
	HttpStatusInvalidToken     HttpStatus = "invalid-token"
	HttpStatusInvalidPassCode  HttpStatus = "invalid-passcode"
	HttpStatusUserAlreadyExist HttpStatus = "user-already-exist"
	HttpStatusInactiveUser     HttpStatus = "inactive-user"
	HttpStatusAccessDenied     HttpStatus = "access-denied"

	// Object Entities
	Role  = "role"
	Admin = "admin"
)
