package dtos

import (
	"mime/multipart"

	"backend.app/src/common/constant"
)

// UploadDocumentDto the certificate of incorporation data object
type UploadDocumentDto struct {
	DocumentType constant.DocumentKind `form:"document_type" validate:"required,is_enum"`
	Document     *multipart.FileHeader `form:"document" validate:"required,is_file"`
}
