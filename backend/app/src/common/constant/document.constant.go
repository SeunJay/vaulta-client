package constant

type DocumentKind string

const (
	DocumentKindProfilePicture               DocumentKind = "profile-picture"
	DocumentKindMeansOfId                    DocumentKind = "means-of-id"
	DocumentKindProofOfAddress               DocumentKind = "proof-of-address"
	DocumentKindValidGovernmentId            DocumentKind = "valid-government-id"
	DocumentKindIncorporationFileCertificate DocumentKind = "incorporation-file-certificate"
	DocumentKindShareHoldingDetails          DocumentKind = "share-holding-details"
	DocumentKindCertificateOfInc             DocumentKind = "certificate-of-incorporation"
	DocumentKindRegulatoryLicenseOfOperation DocumentKind = "regulatory-license-of-operation"
	DocumentKindCertificateCopyOfMemorandum  DocumentKind = "certificate-copy-of-memorandum"
	DocumentKindProofOfBusinessAddress       DocumentKind = "proof-of-business-address"
	DocumentKindShareholdingStructure        DocumentKind = "shareholding-holding-structure"
	DocumentKindFinancialStatement           DocumentKind = "financial-statement"
	DocumentKindSourceOfFunds                DocumentKind = "source-of-funds"
	DocumentKindWolfsbergQuestionnaire       DocumentKind = "wolfsberg-questionnaire"
	DocumentKindAttestation                  DocumentKind = "attestation"
	DocumentKindTaxIdentificationNumber      DocumentKind = "tax-identification-number"
	DocumentKindAntiMoneyLaundering          DocumentKind = "anti-money-laundering"
	DocumentKindShareHolderProofOfAddress    DocumentKind = "shareholder-proof-of-address"
	DocumentKindDirectorsRegister            DocumentKind = "directors-register"

	MaxFileSize    = 1024 * 1024 * 10 // 10MB
	MaxDocFileSize = 1024 * 1024 * 15 // 15MB
)

// String converts the document kind to a string
func (d DocumentKind) String() string {
	return string(d)
}

func (d DocumentKind) IsValid() bool {
	switch d {
	case
		DocumentKindShareholdingStructure,
		DocumentKindAttestation,
		DocumentKindTaxIdentificationNumber,
		DocumentKindAntiMoneyLaundering,
		DocumentKindWolfsbergQuestionnaire,
		DocumentKindSourceOfFunds,
		DocumentKindFinancialStatement,
		DocumentKindCertificateCopyOfMemorandum,
		DocumentKindProofOfBusinessAddress,
		DocumentKindValidGovernmentId,
		DocumentKindIncorporationFileCertificate,
		DocumentKindShareHoldingDetails,
		DocumentKindCertificateOfInc,
		DocumentKindRegulatoryLicenseOfOperation,
		DocumentKindShareHolderProofOfAddress,
		DocumentKindDirectorsRegister,
		DocumentKindProfilePicture:
		return true
	}
	return false
}
