package constant

type (
	RedisKey string
)

const (
	RedisKeyDataAuthStateTokens            RedisKey = "data:auth:state-tokens"
	RedisKeyAccessToken                    RedisKey = "auth:user:access:token"
	RedisKeyPasswordResetToken             RedisKey = "auth:user:password:reset:token"
	RedisKeyRefreshToken                   RedisKey = "auth:user:refresh:token"
	RedisKeyConfirmEmail                   RedisKey = "auth:user:confirm:email:token"
	RedisKeyAdminLoginToken                RedisKey = "auth:user:login:token"
	RedisKeyPasswordRetries                RedisKey = "password:retries"
	RedisKeyValidateBvn                    RedisKey = "bvn:validate"
	RedisKeyBalanceLock                    RedisKey = "balance:lock"
	RedisKeyBankingAllNGNBanks             RedisKey = "banking:all:banks:ngn"
	RedisKeyBankingAllBanksByCountryPrefix RedisKey = "banking:all:banks:" // append country code e.g banking:all:country:NG
	RedisKeyBankingAllZARBanks             RedisKey = "banking:all:banks:zar"
	RedisKeyReset2FAToken                  RedisKey = "settings:user:reset:2fa:token"
	RedisKeyAccountFundingSlackAlert       RedisKey = "alert:account:funding:slack" // used to prevent duplicate alerts
	RedisKeyAccountPayoutSlackAlert        RedisKey = "alert:account:payout:slack"  // used to prevent duplicate alerts
	RedisKeySupportedCryptoAssetIds        RedisKey = "crypto:asset:ids"
	RedisKeyInstantFxSlackAlert            RedisKey = "alert:instant:fx:slack"     // used to prevent duplicate alerts
	RedisKeyCryptoToCryptoSlackAlert       RedisKey = "alert:crypto:payout:slack"  // used to prevent duplicate alerts
	RedisKeyCryptoFundingSlackAlert        RedisKey = "alert:crypto:funding:slack" // used to prevent duplicate alerts
)

func (r RedisKey) ToString() string {
	return string(r)
}
