package core

import (
	"context"
	"fmt"
	"mime/multipart"
	"time"

	"github.com/Vaulta-Inc/go-internals/common/constants"
	"github.com/Vaulta-Inc/go-internals/common/helpers"
	"github.com/Vaulta-Inc/go-internals/models"
	"github.com/Vaulta-Inc/go-internals/response"
	"github.com/google/uuid"

	"backend.app/src/common/constant"
	"backend.app/src/common/message"
	"backend.app/src/dtos"
	"backend.app/src/services/upload"
)

// UploadDocument the method used to upload a given document
func (c *Core) UploadDocument(ctx context.Context, data *dtos.UploadDocumentDto, user *models.User, source *models.AuditSource) *response.Response {
	// get business
	business, err := c.repo.GetBusiness(ctx, helpers.Map{"id": user.BusinessId})
	if err != nil {
		return response.ServerError(err)
	}

	if business.KYB.DocumentsUpload.SignedOff {
		return response.BadRequest(message.ErrDocumentsUploadAlreadySignedOff)
	}
	return c.uploadKybDocument(ctx, business, data.Document, data.DocumentType, user, source)
}

// uploadKybDocument method that uploads the document
func (c *Core) uploadKybDocument(ctx context.Context, business *models.Business, file *multipart.FileHeader, docType constant.DocumentKind, user *models.User, source *models.AuditSource) *response.Response {
	attachmentKinds := []upload.AttachmentKind{upload.AttachmentKindImagePNG, upload.AttachmentKindImageJPEG, upload.AttachmentKindImageJPG, upload.AttachmentKindPDF}
	// upload valid id file
	address := fmt.Sprintf("businesses/%s/documents/%s-%s", business.Slug, docType, uuid.New().String())
	uploadedDoc, err := c.uploadDocument(int64(constants.MaxFileSize), address, file, attachmentKinds)
	if err != nil {
		return response.ServerError(err)
	}

	// check if document already uploaded
	existingDocument, err := c.repo.GetDocument(ctx, helpers.Map{"business_id": business.Id, "document_type": docType.String()})
	if err != nil && err != message.ErrDocumentNotFound {
		return response.ServerError(err)
	}

	if existingDocument == nil {
		// create new entry
		newDocument := &models.Document{
			BusinessId:   business.Id,
			DocumentType: docType.String(),
			Url:          uploadedDoc.Url,
		}

		document, err := c.repo.CreateDocument(ctx, newDocument)
		if err != nil {
			return response.ServerError(err)
		}
		var update models.Business
		kybData := business.KYB
		documentUpload := kybData.DocumentsUpload
		documentUpload = c.setUploadedField(documentUpload, docType, constants.KYBDecisionSubmitted, user)
		kybData.DocumentsUpload = documentUpload
		kybData = startKyb(kybData)
		update.KYB = kybData

		if business.Status != constants.BusinessStatusUndergoingKYB.ToString() {
			update.Status = constants.BusinessStatusUndergoingKYB.ToString()
		}

		// update business KYB
		if err = c.repo.UpdateBusinessByID(ctx, business.Id, &update); err != nil {
			return response.ServerError(err)
		}

		// add to audit log
		if err = c.logDocumentUploaded(ctx, user, document.Id, source); err != nil {
			c.log.Debug(">>>>> ERROR ADDING DOCUMENT UPLOADED ACTION TO AUDIT LOG: %v", err)
		}
		// send to slack
		if err = c.slack.ReportEvent(c.getUserEventDetails(user, business, fmt.Sprintf("uploaded %s", helpers.FromSlug(docType.String()))), c.Config.NexusEventChannelId); err != nil {
			c.log.Debug(">>>>> ERROR SENDING SLACK MESSAGE: %v", err)
		}
		return response.Success(constant.DocumentSuccessfullyUploaded, document)
	}

	// update document
	updateDocument := &models.Document{
		DocumentType: docType.String(),
		Url:          uploadedDoc.Url,
	}

	err = c.repo.UpdateDocumentById(ctx, existingDocument.Id, updateDocument)
	if err != nil {
		return response.ServerError(err)
	}

	// update business info
	var update models.Business
	kybData := business.KYB
	documentUpload := kybData.DocumentsUpload
	documentUpload = c.setUploadedField(documentUpload, docType, constants.KYBDecisionReSubmitted, user)
	kybData.DocumentsUpload = documentUpload
	update.KYB = kybData

	// update business KYB
	if err = c.repo.UpdateBusinessByID(ctx, business.Id, &update); err != nil {
		return response.ServerError(err)
	}

	// add to audit log
	if err = c.logDocumentReUploaded(ctx, user, business.Id, source); err != nil {
		c.log.Debug(">>>>> ERROR ADDING DOCUMENT RE-UPLOADED ACTION TO AUDIT LOG: %v", err)
	}
	// send to slack
	if err = c.slack.ReportEvent(c.getUserEventDetails(user, business, fmt.Sprintf("re uploaded %s", helpers.FromSlug(docType.String()))), c.Config.NexusEventChannelId); err != nil {
		c.log.Debug(">>>>> ERROR SENDING SLACK MESSAGE: %v", err)
	}
	return response.Success(constant.DocumentSuccessfullyUploaded, nil)
}

// setUploadedField set the uploaded document's field to true
func (c *Core) setUploadedField(documentUpload models.DocumentsUpload, docType constant.DocumentKind, decision constants.KYBDecision, user *models.User) models.DocumentsUpload {
	if documentUpload.UploadHistory == nil {
		documentUpload.UploadHistory = &models.KYBDecisionData{}
	}
	decisionData := models.DecisionData{
		Decision:    decision.ToString(),
		SubmittedAt: time.Now().UTC(),
		SubmittedBy: fmt.Sprintf("%s was %s by %s %s", helpers.FromSlug(docType.String()), decision, user.FirstName, user.LastName),
	}
	documentUpload.UploadHistory.History = append(documentUpload.UploadHistory.History, decisionData)
	if docType == constant.DocumentKindCertificateOfInc {
		documentUpload.CertificateOfInc = true
	}
	if docType == constant.DocumentKindRegulatoryLicenseOfOperation {
		documentUpload.RegulatoryLicenseOfOperation = true
	}

	if docType == constant.DocumentKindCertificateCopyOfMemorandum {
		documentUpload.CertificateCopyOfMemorandum = true
	}

	if docType == constant.DocumentKindProofOfBusinessAddress {
		documentUpload.ProofOfBusinessAddress = true
	}

	if docType == constant.DocumentKindShareholdingStructure {
		documentUpload.ShareholdingStructure = true
	}

	if docType == constant.DocumentKindFinancialStatement {
		documentUpload.FinancialStatement = true
	}

	if docType == constant.DocumentKindSourceOfFunds {
		documentUpload.SourceOfFunds = true
	}

	if docType == constant.DocumentKindTaxIdentificationNumber {
		documentUpload.TaxIdentificationNumber = true
	}

	if docType == constant.DocumentKindAntiMoneyLaundering {
		documentUpload.AntiMoneyLaundering = true
	}

	if docType == constant.DocumentKindWolfsbergQuestionnaire {
		documentUpload.WolfsbergQuestionnaire = true
	}
	if docType == constant.DocumentKindAttestation {
		documentUpload.Attestation = true
	}

	return documentUpload
}

// GetAllUploadedDocuments gets all documents uploaded for a business
func (c *Core) GetAllUploadedDocuments(ctx context.Context, user *models.User, query *models.APIPagingDto) *response.Response {
	result, err := c.repo.GetAllDocuments(ctx, user.BusinessId, query)
	if err != nil {
		return response.ServerError(err)
	}
	return response.Success(constant.Success, result)
}
