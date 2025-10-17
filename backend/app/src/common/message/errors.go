package message

import (
	"errors"
	"fmt"

	"github.com/Vaulta-Inc/go-internals/common/constants"
)

type SystemError error

var (
	ErrNoDataFound                                     = errors.New("no data found")
	ErrFundRaiserNotFound                              = errors.New("fund raiser not found")
	ErrRecordNotFound                                  = errors.New("record not found")
	ErrAccountNotFound                                 = errors.New("account not found")
	ErrBalanceNotFound                                 = errors.New("balance not found")
	ErrAssetNetworkRequired                            = errors.New("asset network required")
	ErrAccountNotActive                                = errors.New("account not active")
	ErrAccountDetailNotFound                           = errors.New("account detail not found")
	ErrCustomerNotFound                                = errors.New("customer not found")
	ErrAccountAlreadyActivated                         = errors.New("account already activated")
	ErrVirtualAccountAlreadyExists                     = errors.New("virtual account already exists")
	ErrClientNotFound                                  = errors.New("client not found")
	ErrPaymentNotFound                                 = errors.New("payment not found")
	ErrApiKeyNotFound                                  = errors.New("api key not found")
	ErrRoleNotFound                                    = errors.New("role not found")
	ErrBusinessNotFound                                = errors.New("business not found")
	ErrBusinessNeedsNGNDirector                        = errors.New("business needs at least a nigerian director with a valid bvn")
	ErrDocumentsUploadAlreadySignedOff                 = errors.New("documents upload already signed off")
	ErrBusinessEmailAlreadyConfirmed                   = errors.New("business email already confirmed")
	ErrBusinessEmailAlreadyExists                      = errors.New("an account with email already exists")
	ErrBusinessNameAlreadyExists                       = errors.New("business with business name already exists")
	ErrUserEmailAlreadyExists                          = errors.New("user email already exists")
	ErrAdminNotFound                                   = errors.New("admin not found")
	ErrScholarshipProgramNotFound                      = errors.New("scholarship program not found")
	ErrScholarshipNotFound                             = errors.New("scholarship not found")
	ErrWalletNotFound                                  = errors.New("wallet not found")
	ErrCompanyInfoAlreadyApproved                      = errors.New("company info already approved")
	ErrVerificationAlreadyInProgress                   = errors.New("verification already in progress")
	ErrUserNotFound                                    = errors.New("user not found")
	ErrUserWithEmailAlreadyExists                      = errors.New("user with email already exists")
	ErrGiftNotFound                                    = errors.New("gift not found")
	ErrMoneyRequestNotFound                            = errors.New("money request not found")
	ErrRecipientAccountNotFound                        = errors.New("recipient account not found")
	ErrSchoolNotFound                                  = errors.New("school not found")
	ErrBeneficiaryNotFound                             = errors.New("beneficiary not found")
	ErrApprovalNotFound                                = errors.New("approval not found")
	ErrProviderDocumentNotFound                        = errors.New("provider document not found")
	ErrBusinessProviderNotFound                        = errors.New("business provider not found")
	ErrBeneficiaryProviderNotFound                     = errors.New("beneficiary provider not found")
	ErrAccountRequestFailed                            = errors.New("account request failed")
	ErrAccountRestricted                               = errors.New("account restricted, please contact support")
	ErrBeneficiaryAlreadyExists                        = errors.New("beneficiary already exists")
	ErrSavingsGoalNotFound                             = errors.New("savings goal not found")
	ErrExpenseNotFound                                 = errors.New("expense not found")
	ErrAllocationNotFound                              = errors.New("allocation not found")
	ErrTaskNotFound                                    = errors.New("task not found")
	ErrReportNotFound                                  = errors.New("report not found")
	ErrGlAccountNotFound                               = errors.New("gl account not found")
	ErrMoneyOrderNotFound                              = errors.New("money order not found")
	ErrTransactionNotFound                             = errors.New("transaction not found")
	ErrDirectorNotFound                                = errors.New("director not found")
	ErrFeeNotFound                                     = errors.New("fee not found")
	ErrLienNotFound                                    = errors.New("lien not found")
	ErrAgentNotFound                                   = errors.New("agent not found")
	ErrLicenseNotFound                                 = errors.New("license not found")
	ErrDocumentNotFound                                = errors.New("document not found")
	ErrBvnVerificationNotSuccessful                    = errors.New("bvn validation not successful")
	ErrDirectorsInfoAlreadySignedOff                   = errors.New("director's information already signed off")
	ErrContactPersonInfoAlreadyApproved                = errors.New("contact person info already approved")
	ErrEntityContactPersonInfoNotSubmitted             = errors.New("contact person information not submitted yet")
	ErrContactPersonAlreadySubmitted                   = errors.New("entity address already submitted")
	ErrEntityAddressAlreadyApproved                    = errors.New("entity address already approved")
	ErrEntityAddressAlreadySubmitted                   = errors.New("entity address already submitted")
	ErrEntityNotFound                                  = errors.New("entity not found")
	ErrDirectorWithEmailExistsForBusiness              = errors.New("director with email already exists for this business")
	ErrDirectorWithValidIdExistsForBusiness            = errors.New("director with same valid id number already exists for this business")
	BiometricsLinkAlreadySent                          = errors.New("biometrics verification link already sent")
	ErrDirectorWithBvnExistsForBusiness                = errors.New("director with bvn already exists for this business")
	ErrEntityShareMustBeGreaterThan25                  = errors.New("entity's share must be greater than 25 %")
	BiometricsInfoAlreadyApproved                      = errors.New("biometrics info already approved")
	BiometricsLinkHadNeverBeenSent                     = errors.New("biometrics verification link had never been sent")
	ErrDirectorWithPhoneExistsForBusiness              = errors.New("director with phone number already exists for this business")
	ErrDirectorAlreadyApproved                         = errors.New("director already approved")
	ErrDirectorsAlreadyApproved                        = errors.New("all directors already approved")
	ErrEntityAlreadyApproved                           = errors.New("entity already approved")
	ErrBusinessAlreadyActivated                        = errors.New("business already activated")
	ErrTransactionProfileAlreadyApproved               = errors.New("transaction profile already approved")
	ErrRegulatoryBodyIsRequired                        = errors.New("regulatory body is required, since business is regulated")
	ErrBusinessEmailNotConfirmedYet                    = errors.New("business email not confirmed yet")
	ErrCompanyInformationNotSubmitted                  = errors.New("company information not submitted yet")
	ErrCompanyTransactionProfileSubmitted              = errors.New("company transaction profile already submitted")
	ErrTransactionProfileNotSubmitted                  = errors.New("transaction profile not submitted yet")
	ErrEntityAddressNotSubmitted                       = errors.New("entity address not submitted yet")
	ErrCompanyInformationNotApproved                   = errors.New("company information not approved yet")
	ErrDirectorsInformationNotApproved                 = errors.New("directors information not approved yet")
	ErrCompanyInformationAlreadySubmitted              = errors.New("company information already submitted")
	ErrRoleWithSlugExists                              = errors.New("role with slug already exist")
	ErrOperationalAddressIsRequired                    = errors.New("operational is required, since it's not same as business address")
	ErrBusinessHasUBO                                  = errors.New("business already has an ultimate beneficiary owner")
	ErrEntityWithSharesNotSubmitted                    = errors.New("entity with shares not submitted yet")
	ErrDirectorsNotSubmitted                           = errors.New("directors not submitted yet")
	ErrTotalSharesCannotBeMoreThan100                  = errors.New("total shares cannot be more that 100 %")
	ErrAllEntitiesNeedToBeApproved                     = errors.New("all entities need to be approved")
	ErrAllDirectorsNeedToBeApproved                    = errors.New("all directors need to be approved")
	ErrSomethingWentWrong                              = errors.New("something went wrong, please check logs for more info")
	ErrInvalidToken                                    = errors.New("invalid token")
	ErrInvalidBalance                                  = errors.New("invalid balance")
	ErrInvalidSystemError                              = errors.New("system error")
	ErrInsufficientBalance                             = errors.New("insufficient balance")
	ErrInsufficientPayout                              = errors.New("payout less than minimum allowed amount")
	ErrSystemError                                     = errors.New("system error")
	ErrInvalidPasscode                                 = errors.New("invalid passcode")
	ErrUserDoesNotExist                                = errors.New("user does not exist")
	ErrIncorrectLogin                                  = errors.New("incorrect login details")
	ErrCouldNotGenerateToken                           = errors.New("could not generate token")
	ErrInvalidObjectID                                 = errors.New("invalid object id")
	ErrInvalidInput                                    = errors.New("invalid input")
	ErrTooManyRequests                                 = errors.New("too many requests")
	ErrAccessDenied                                    = errors.New("access denied")
	ErrPaymentMethodNotYetImplemented                  = errors.New("payment method not yet implemented")
	ErrUserBiometricsAlreadyVerified                   = errors.New("user biometrics already verified")
	ErrDirectorAlreadyVerified                         = errors.New("director already verified")
	ErrUserNotSuccessfullyActivated                    = errors.New("user not successfully activated")
	ErrInactiveUser                                    = errors.New("user not activated")
	ErrInactiveCryptoWallet                            = errors.New("inactive crypto wallet")
	ErrIncorrectPassword                               = errors.New("incorrect password")
	ErrPasswordResetEmailNotSent                       = errors.New("password reset email not successfully sent")
	ErrPasswordResetNotSuccessful                      = errors.New("password reset not successful")
	ErrNoActiveSession                                 = errors.New("user has no active session")
	ErrNoAccountWithSlugExists                         = errors.New("a reserve account with this slug already exists")
	ErrUserHasPendingUncompletedKyc                    = errors.New("user has pending uncompleted kyc")
	ErrAddressConfirmed                                = errors.New("user address already confirmed")
	ErrAlreadyActivated                                = errors.New("user already activated")
	Err2faAlreadySetup                                 = errors.New("2fa already set up")
	Err2faNotSetup                                     = errors.New("2fa not set up")
	ErrUnableToGenerate2fa                             = errors.New("unable to generate 2fa")
	ErrUnableToGenerate2faRecoveryCodes                = errors.New("unable to generate 2fa recovery codes")
	ErrUnableToReset2fa                                = errors.New("unable to reset 2fa")
	ErrInvalid2faCode                                  = errors.New("invalid 2fa code")
	ErrTooManyPasswordRetries                          = errors.New("too many password retries, user deactivated")
	ErrAuthHeaderNotProvided                           = errors.New("authorization header is not provided")
	ErrUnauthorized                                    = errors.New("unauthorized")
	ErrBusinessNotActive                               = errors.New("business is not yet activated")
	ErrCryptoAssetsOnlyAllowed                         = errors.New("only crypto assets are allowed")
	ErrCryptoAssetNotSupported                         = errors.New("asset is not supported. please contact support")
	ErrCryptoWalletExists                              = errors.New("crypto wallet with this details already exists")
	ErrCryptoWalletNotFound                            = errors.New("crypto wallet not found")
	ErrCryptoWalletNotActive                           = errors.New("crypto wallet is not active")
	ErrAssetWalletAlreadyExists                        = errors.New("api error code - 1026: Asset wallet already exists in the vault account")
	ErrTransferToSelfNotAllowed                        = errors.New("transfer to self not allowed")
	ErrNetworkMismatch                                 = errors.New("network mismatch")
	ErrCurrencyMismatch                                = errors.New("currency mismatch")
	ErrInvalidTransferPath                             = errors.New("invalid transfer path")
	ErrProcessorDataNotFound                           = errors.New("processor data not found")
	ErrTransactionAlreadyProcessed                     = errors.New("transaction already processed")
	ErrTransactionCannotBeProcessed                    = errors.New("transaction cannot be processed. amount mismatch")
	ErrTransactionWithAmountNotFound                   = errors.New("transaction with amount not found")
	ErrExternalWalletNotFound                          = errors.New("external wallet not found")
	ErrExternalWalletAlreadyExists                     = errors.New("external wallet already exists")
	ErrExternalWalletSlugAlreadyExists                 = errors.New("external wallet with slug already exists")
	ErrExternalWalletNotActive                         = errors.New("external wallet not active")
	ErrInvalidEventKey                                 = errors.New("invalid event key")
	ErrInvalidFlowId                                   = errors.New("invalid flow id")
	ErrInvalidTransaction                              = errors.New("invalid transaction")
	ErrInvalidSignatureKey                             = errors.New("invalid signature key")
	ErrCountryTransferCodeEmpty                        = errors.New("country transfer code can not be empty")
	ErrCountryTransferCodeTypeEmpty                    = errors.New("country transfer code type can not be empty")
	ErrBankCodeEmpty                                   = errors.New("bank code can not be empty")
	ErrIntlTransferCodeTypeEmpty                       = errors.New("intl transfer code type can not be empty")
	ErrIntlTransferCodeEmpty                           = errors.New("intl transfer code can not be empty")
	ErrCountryAccountTypeEmpty                         = errors.New("country account type can not be empty")
	ErrAccountForCurrencyAlreadyExists                 = errors.New("account for this currency already exists")
	ErrVaultaAccDetailsDoesNotExistForCurrency         = errors.New("vaulta account details does not exist for this currency")
	ErrLockedForDebitTransactions                      = errors.New("account is locked for debit transactions")
	ErrBeneficiaryEmailRequired                        = errors.New("beneficiary email required")
	ErrBankAddressRequired                             = errors.New("bank address required")
	ErrBeneficiaryAddressRequired                      = errors.New("beneficiary address required")
	ErrRoutingNumberRequired                           = errors.New("routing number required")
	ErrACHAccountTypeRequired                          = errors.New("ach account type required")
	ErrInvalidAccountNumber                            = errors.New("invalid account number")
	ErrInvalidRoutingNumber                            = errors.New("invalid routing number")
	ErrSwiftCodeRequired                               = errors.New("swift code required")
	ErrSortCodeRequired                                = errors.New("sort code required")
	ErrBankCodeRequired                                = errors.New("bank code required")
	ErrInvalidIBAN                                     = errors.New("invalid IBAN")
	ErrTransactionFeeNotFound                          = errors.New("unable to get transaction fee")
	ErrInvalidLienAmount                               = errors.New("invalid lien amount")
	ErrLienAlreadyProcessed                            = errors.New("lien already processed")
	ErrExchangeRateNotFound                            = errors.New("exchange rate not found")
	ErrOperationNotSupported                           = errors.New("operation not supported")
	ErrEventTypeNotSupported                           = errors.New("event status not supported")
	ErrCurrencyNotYetImplemented                       = errors.New("currency not yet implemented")
	ErrExchangeRateExpired                             = errors.New("rate expired. please fetch a new rate")
	ErrSourceAndDestinationCannotBeTheSame             = errors.New("source and destination cannot be the same")
	ErrInvalidRequest                                  = errors.New("invalid request")
	ErrTransactionExpired                              = errors.New("transaction has expired. please initiate a new transaction")
	ErrPendingTransactionWithSameAmountAwaitingDeposit = errors.New("there is a pending transaction with this amount awaiting deposit. kindly conclude it")
	ErrProviderNotSupported                            = errors.New("provider not supported")
	ErrCountryNotYetSupported                          = errors.New("country not yet supported")
	ErrFailedToFetchBanks                              = errors.New("failed to fetch banks")
	ErrCurrencyNotFound                                = errors.New("currency not found")
	ErrCurrencySettingsNotFound                        = errors.New("currency settings not found")
	ErrInvalidCurrencyCode                             = errors.New("invalid currency code")
	ErrMoMoProviderIsRequired                          = errors.New("momo provider is required")
	ErrMobileNumberRequired                            = errors.New("mobile number is required")
	ErrAnErrorOccurred                                 = errors.New("an error occurred")
	ErrUpdateNotSuccessful                             = errors.New("update not successful")
	ErrInvalidKey                                      = errors.New("invalid key")
	ErrInvalidApiKey                                   = errors.New("authentication failed due to an invalid key")
	ErrInvalidAuthorizationHeader                      = errors.New("authorization header is not provided")
)

// ErrInvalidCurrency when a currency is invalid for an operation
func ErrInvalidCurrency(currency string) error {
	return fmt.Errorf("invalid currency: %s", currency)
}

// ErrInvalidTransferFundingSource when a transfer funding source is not allowed for an operation
func ErrInvalidTransferFundingSource(source string) error {
	return fmt.Errorf("unsupported transfer funding source type: %s", source)
}

// ErrInvalidInstantFXSource when an instant fx source is not allowed for an operation
func ErrInvalidInstantFXSource(source string) error {
	return fmt.Errorf("%s: transfer source not allowed", source)
}

// ErrInvalidInstantFXDestination when an instant fx destination is not allowed for an operation
func ErrInvalidInstantFXDestination(source string) error {
	return fmt.Errorf("%s: transfer destination not allowed", source)
}

// ErrInvalidCountry when a country is invalid for an operation
func ErrInvalidCountry(country string) error {
	return fmt.Errorf("invalid country: %s", country)
}

// ErrInvalidAccountName when an account name is invalid for an operation
func ErrInvalidAccountName(accountName string) error {
	return fmt.Errorf("invalid account name: %s", accountName)
}

// ErrInvalidPhonePrefix when a phone prefix is invalid for an operation
func ErrInvalidPhonePrefix(prefix string) error {
	return fmt.Errorf("invalid phone prefix: %s", prefix)
}

// ErrInvalidCountryTransferCodeType when a country transfer code type is invalid for an operation
func ErrInvalidCountryTransferCodeType(countryTransferCodeType string) error {
	return fmt.Errorf("invalid country transfer code type: %s", countryTransferCodeType)
}

// ErrInvalidConversionCorridor when a conversion corridor is invalid for an operation
func ErrInvalidConversionCorridor(corridor string) error {
	return fmt.Errorf("invalid transaction currency pair: %s", corridor)
}

// ErrGenerateMockAccountDetailsFailed when a generate mock account details failed for a currency by a provider
func ErrGenerateMockAccountDetailsFailed(currency constants.Currency, provider constants.Provider) error {
	return fmt.Errorf("failed to generate mock account details for %s by provider %s", currency.ToString(), provider.String())
}

// ErrBankNotSupported when a bank is not supported for an operation
func ErrBankNotSupported(bankName string) error {
	return fmt.Errorf("bank not supported: %s", bankName)
}

// ErrAuthorizationTypeNotSupported when an authorization header type is not supported for an operation
func ErrAuthorizationTypeNotSupported(authorizationType string) error {
	return fmt.Errorf("unsupported authorization type %s", authorizationType)
}
