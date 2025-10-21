package config

import (
	"fmt"
	"os"

	"github.com/joho/godotenv"
	"github.com/rs/zerolog/log"
	"gopkg.in/go-playground/validator.v9"

	"github.com/Vaulta-Inc/go-internals/common/constants"
	"github.com/Vaulta-Inc/go-internals/common/helpers"
)

// ConfigType The Configuration data object
type ConfigType struct {
	AppEnv                            string `validate:"required"`
	PGHost                            string `validate:"required"`
	PGPort                            string `validate:"required"`
	PGUser                            string `validate:"required"`
	PGPassword                        string `validate:"required"`
	PGBusinessDatabase                string `validate:"required"`
	RedisUri                          string `validate:"required"`
	RedisPort                         string
	LogLevel                          string
	Address                           string
	Port                              string
	JwtSecret                         string `validate:"required"`
	JwtSecretExpiry                   string `validate:"required"`
	WebAppDomain                      string
	AppHost                           string
	EnableSwagger                     string
	AwsRegion                         string
	AwsS3AccessKeyID                  string
	AwsS3SecretAccessKey              string
	AwsS3Bucket                       string
	StorageEndpoint                   string
	StorageBaseUrl                    string
	SendGridApiKey                    string `validate:"required"`
	PostmarkToken                     string `validate:"required"`
	FireBaseAuthKey                   string
	VeeBotAuthToken                   string `validate:"required"`
	MetamapBaseUrl                    string `validate:"required"`
	MetamapClientId                   string `validate:"required"`
	MetamapClientSecret               string `validate:"required"`
	Base64SecretKey                   string `validate:"required"`
	MetaMapBvnWebhookUrl              string `validate:"required"`
	MetaMapWebhookSecret              string `validate:"required"`
	MetaMapBioVerificationFlowId      string `validate:"required"`
	MetaMapBusinessVerificationFlowId string `validate:"required"`
	MetaMapDirectorVerificationFlowId string `validate:"required"`
	MetamapBiometricsLink             string `validate:"required"`
	FireblocksBaseURL                 string `validate:"required"`
	FireblocksPrivateKeyBase64        string `validate:"required"`
	FireblocksApiKey                  string `validate:"required"`
	FireBlocksWebhookPrivateKey       string `validate:"required"`
	NexusEventChannelId               string `validate:"required"`
	EncryptionKey                     string `validate:"required"`
	AnchorSecretKey                   string `validate:"required"`
	AnchorBaseUrl                     string `validate:"required"`
	AnchorWebhookSecretKey            string `validate:"required"`
	AnchorVaultaMasterAccount         string `validate:"required"`
	AnchorIpAddress                   string `validate:"required"`
	FinanceChannelId                  string `validate:"required"`
	FireblocksVaultaProviderReference string `validate:"required"`
	AnchorVaultaVirtualAccountId      string `validate:"required"`
	AnchorVaultaAccountNumber         string `validate:"required"`
	AnchorVaultaBankName              string `validate:"required"`
	GlobusBaseUrl                     string `validate:"required"`
	GlobusClientId                    string `validate:"required"`
	GlobusClientSecret                string `validate:"required"`
	GlobusVaultaAccount               string `validate:"required"`
	MavaPayBaseUrl                    string `validate:"required"`
	MavaAPIKey                        string `validate:"required"`
	MagmaSendBaseUrl                  string `validate:"required"`
	MagmaSendApiKey                   string `validate:"required"`
	MagmaSendWebhookSecret            string `validate:"required"`
}

// GetConfig The function to load the configuration variables from the environment variables.
func GetConfig() *ConfigType {
	if os.Getenv("APP_ENV") != "prod" && os.Getenv("APP_ENV") != "stg" && os.Getenv("APP_ENV") != "beta" {
		if err := godotenv.Load(".env"); err != nil {
			log.Fatal().Err(err).Msgf("env file error: %s", err.Error())
		}
	}

	fmt.Printf("App environemt is: %s%s%s\n", constants.ColorOrange, os.Getenv("APP_ENV"), constants.ColorReset)

	ConfigVariables := ConfigType{
		AppEnv:                            helpers.Getenv("APP_ENV", "local"),
		PGHost:                            os.Getenv("PG_HOST"),
		PGPort:                            os.Getenv("PG_PORT"),
		PGUser:                            os.Getenv("PG_USER"),
		PGPassword:                        os.Getenv("PG_PASSWORD"),
		PGBusinessDatabase:                os.Getenv("PG_BUSINESS_DATABASE"),
		RedisUri:                          helpers.Getenv("REDIS_URI"),
		RedisPort:                         helpers.Getenv("REDIS_PORT"),
		LogLevel:                          helpers.Getenv("LOG_LEVEL", "debug"),
		Address:                           helpers.Getenv("ADDRESS", "127.0.0.1"),
		Port:                              helpers.Getenv("PORT", "7000"),
		JwtSecret:                         os.Getenv("JWT_SECRET"),
		JwtSecretExpiry:                   os.Getenv("JWT_SECRET_EXPIRY"),
		WebAppDomain:                      os.Getenv("WEB_APP_DOMAIN"),
		AppHost:                           helpers.Getenv("APP_HOST", "0.0.0.0"),
		EnableSwagger:                     helpers.Getenv("ENABLE_SWAGGER", "true"),
		AwsRegion:                         os.Getenv("AWS_REGION"),
		AwsS3AccessKeyID:                  os.Getenv("AWS_S3_ACCESS_KEY_ID"),
		AwsS3SecretAccessKey:              os.Getenv("AWS_S3_SECRET_ACCESS_KEY"),
		AwsS3Bucket:                       os.Getenv("AWS_S3_BUCKET"),
		StorageEndpoint:                   os.Getenv("STORAGE_ENDPOINT"),
		StorageBaseUrl:                    os.Getenv("STORAGE_BASE_URL"),
		SendGridApiKey:                    os.Getenv("SENDGRID_API_KEY"),
		PostmarkToken:                     os.Getenv("POSTMARK_TOKEN"),
		FireBaseAuthKey:                   os.Getenv("FIREBASE_AUTH_KEY"),
		VeeBotAuthToken:                   os.Getenv("VEE_BOT_AUTH_TOKEN"),
		MetamapBaseUrl:                    os.Getenv("METAMAP_BASE_URL"),
		MetamapClientId:                   os.Getenv("METAMAP_CLIENT_ID"),
		MetamapClientSecret:               os.Getenv("METAMAP_CLIENT_SECRET"),
		Base64SecretKey:                   os.Getenv("BASE64_SECRET_KEY"),
		MetaMapWebhookSecret:              os.Getenv("META_MAP_WEBHOOK_SECRET"),
		MetaMapBioVerificationFlowId:      os.Getenv("META_MAP_BIO_VERIFICATION_FLOW_ID"),
		MetaMapBusinessVerificationFlowId: os.Getenv("META_MAP_BUSINESS_VERIFICATION_FLOW_ID"),
		MetaMapDirectorVerificationFlowId: os.Getenv("META_MAP_DIRECTOR_VERIFICATION_FLOW_ID"),
		MetaMapBvnWebhookUrl:              os.Getenv("METAMAP_BVN_WEBHOOK_URL"),
		MetamapBiometricsLink:             os.Getenv("METAMAP_BIOMETRICS_LINK"),
		FireblocksBaseURL:                 os.Getenv("FIREBLOCKS_BASE_URL"),
		FireblocksPrivateKeyBase64:        os.Getenv("FIREBLOCKS_PRIVATE_KEY_BASE64"),
		FireblocksApiKey:                  os.Getenv("FIREBLOCKS_API_KEY"),
		FireBlocksWebhookPrivateKey:       os.Getenv("FIREBLOCKS_WEBHOOK_PRIVATE_KEY"),
		EncryptionKey:                     os.Getenv("ENCRYPTION_KEY"),
		NexusEventChannelId:               os.Getenv("NEXUS_EVENT_CHANNEL_ID"),
		AnchorSecretKey:                   os.Getenv("ANCHOR_SECRET_KEY"),
		AnchorBaseUrl:                     os.Getenv("ANCHOR_BASE_URL"),
		AnchorWebhookSecretKey:            os.Getenv("ANCHOR_WEBHOOK_SECRET_KEY"),
		AnchorVaultaMasterAccount:         os.Getenv("ANCHOR_VAULTA_MASTER_ACC"),
		AnchorIpAddress:                   os.Getenv("ANCHOR_IP_ADDRESS"),
		FinanceChannelId:                  os.Getenv("FINANCE_CHANNEL_ID"),
		FireblocksVaultaProviderReference: os.Getenv("FIREBLOCKS_VAULTA_PROVIDER_REFERENCE"),
		AnchorVaultaVirtualAccountId:      os.Getenv("ANCHOR_VAULTA_VIRTUAL_ACC_ID"),
		AnchorVaultaAccountNumber:         os.Getenv("ANCHOR_VAULTA_ACC_NUMBER"),
		AnchorVaultaBankName:              os.Getenv("ANCHOR_VAULTA_ACC_BANK_NAME"),
		GlobusBaseUrl:                     os.Getenv("GLOBUS_BASE_URL"),
		GlobusClientId:                    os.Getenv("GLOBUS_CLIENT_ID"),
		GlobusClientSecret:                os.Getenv("GLOBUS_CLIENT_SECRET"),
		GlobusVaultaAccount:               os.Getenv("GLOBUS_VAULTA_ACCOUNT"),
		MavaPayBaseUrl:                    os.Getenv("MAVAPAY_BASE_URL"),
		MavaAPIKey:                        os.Getenv("MAVAPAY_API_KEY"),
		MagmaSendBaseUrl:                  os.Getenv("MAGMA_SEND_BASE_URL"),
		MagmaSendApiKey:                   os.Getenv("MAGMA_SEND_API_KEY"),
		MagmaSendWebhookSecret:            os.Getenv("MAGMA_SEND_WEBHOOK_SECRET"),
	}

	validate := validator.New()
	err := validate.Struct(ConfigVariables)

	if err != nil {
		log.Fatal().Err(err).Msgf("env validation error: %s", err.Error())
	}
	return &ConfigVariables
}
