package constant

type PdfPackage string

const (
	PdfPackagePdFire PdfPackage = "pdfire"

	DefaultTimeZone = "Africa/Lagos"
)

func (p PdfPackage) ToString() string {
	return string(p)
}
