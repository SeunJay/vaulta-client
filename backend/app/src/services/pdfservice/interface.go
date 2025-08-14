package pdfservice

import (
	"context"
	"os"
	"path/filepath"

	"github.com/Vaulta-Inc/go-internals/common/helpers"
)

type PdfService interface {
	GeneratePDF(ctx context.Context, htmlString string) ([]byte, error)
	ParseReceiptHtml(content helpers.Map, template string) (*string, error)
}

func parseReceiptHtml(content helpers.Map, template string) (*string, error) {
	cwd, _ := os.Getwd()
	transactionPdfFolder := filepath.Join(cwd, "templates", "pdf", "transactions-receipt")

	templateFileName := filepath.Join(transactionPdfFolder, template+".html")

	// images
	backgroundImage := filepath.Join(transactionPdfFolder, "assets", "bg-image.png")
	logo := filepath.Join(transactionPdfFolder, "assets", "vaulta-logo.svg")

	// font
	// allaweeFont := filepath.Join(transactionPdfFolder, "allawee-font.ttf")

	// // scripts
	// tailwind := filepath.Join(transactionPdfFolder, "tailwindcss.js")

	content["backgroundImage"] = backgroundImage
	content["logo"] = logo
	// content["tailwind"] = tailwind
	// content["allaweeFont"] = allaweeFont

	return helpers.ParseTemplate(templateFileName, content)

}
