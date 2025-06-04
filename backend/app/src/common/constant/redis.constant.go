package constant

type (
	RedisKey string
)

const (
	RedisKeyDataAuthStateTokens RedisKey = "data:auth:state-tokens"
	RedisKeyAccessToken         RedisKey = "auth:user:access:token"
	RedisKeyPasswordResetToken  RedisKey = "auth:user:password:reset:token"
	RedisKeyRefreshToken        RedisKey = "auth:user:refresh:token"
	RedisKeyConfirmEmail        RedisKey = "auth:user:confirm:email:token"
	RedisKeyAdminLoginToken     RedisKey = "auth:user:login:token"
	RedisKeyPasswordRetries     RedisKey = "password:retries"
	RedisKeyValidateBvn         RedisKey = "bvn:validate"
	RedisKeyBalanceLock         RedisKey = "balance:lock"
	RedisKeyBankingAllBanks     RedisKey = "banking:all:banks"
	RedisKeyCryptoGetNetworkFee RedisKey = "crypto:get:network:fee"
	RedisKeyInitiate2FALogin    RedisKey = "auth:user:initiate:2fa:login"
)

func (r RedisKey) ToString() string {
	return string(r)
}
