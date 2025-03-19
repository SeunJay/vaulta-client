package constants

type (
	RedisKey string
)

const (
	RedisKeyDataAuthStateTokens RedisKey = "data:auth:state-tokens"
	RedisKeyAccessToken         RedisKey = "auth:admin:access:token"
	RedisKeyRefreshToken        RedisKey = "auth:admin:refresh:token"
	RedisKeyConfirmEmail        RedisKey = "auth:admin:confirm:email:token"
	RedisKeyAdminLoginToken     RedisKey = "auth:admin:login:token"
	RedisKeyPasswordRetries     RedisKey = "password:retries"
	RedisKeyValidateBvn         RedisKey = "bvn:validate"
)
