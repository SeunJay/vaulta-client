package pdfservice

import (
	"bytes"
	"context"
	"time"

	"github.com/Vaulta-Inc/go-internals/common/helpers"
	"github.com/modernice/pdfire"
)

type PdFire struct {
}

func NewPdfire() PdfService {
	pfFire := &PdFire{}
	return PdfService(pfFire)
}

func (p *PdFire) GeneratePDF(ctx context.Context, htmlString string) ([]byte, error) {
	d, _ := time.ParseDuration("20m")
	// generate receipt
	options := pdfire.NewConversionOptions()
	options.HTML = htmlString
	options.Timeout = d

	pdf := bytes.NewBuffer(make([]byte, 0))

	// Create PDF from an HTML string
	err := pdfire.ConvertHTML(ctx, pdf, options)
	if err != nil {
		return nil, err
	}

	return pdf.Bytes(), nil
}

func (p *PdFire) ParseReceiptHtml(content helpers.Map, template string) (*string, error) {
	return parseReceiptHtml(content, template)

}
