package handlers

import (
	"crypto"
	"crypto/rsa"
	"crypto/sha1"
	"crypto/sha256"
	"crypto/sha512"
	"encoding/base64"
	"encoding/json"
	"io"
	"net/http"
	"strings"

	"github.com/Vaulta-Inc/go-internals/common/constants"
	"github.com/Vaulta-Inc/go-internals/common/helpers"
	"github.com/Vaulta-Inc/go-internals/integrations/banking"
	"github.com/Vaulta-Inc/go-internals/response"
	"github.com/gin-gonic/gin"

	"backend.app/src/common/message"
	"backend.app/src/dtos"
)

// HandleFireBlockTransaction handles the fireblocks transaction webhook
func (h *Handler) HandleFireBlockTransaction(c *gin.Context) {
	input, err := h.verifyFireBlocksTransactions(c)
	if err != nil {
		h.log.Debug(">>>>>> HandleFireBlockTransaction : %v", err)
		result := response.BadRequest(err, constants.HttpStatusInvalidInput)
		c.JSON(result.Code, result)
		return
	}

	// we're only treating this message type
	if input.Type == "TRANSACTION_STATUS_UPDATED" {
		result := h.core.HandleFireBlockTransaction(c, input)
		c.JSON(result.Code, result)
		return
	}
	c.JSON(http.StatusBadRequest, response.BadRequest(message.ErrEventTypeNotSupported))
}

// HandleMetaMapBiometricsVerification handles the metamap biometrics verification webhook
func (h *Handler) HandleMetaMapBiometricsVerification(c *gin.Context) {
	input, err := h.verifyMetaMapVerification(c)
	if err != nil {
		h.log.Debug(">>>>>> HandleMetaMapBiometricsVerification : %v", err)
		result := response.BadRequest(err, constants.HttpStatusInvalidInput)
		c.JSON(result.Code, result)
		return
	}

	result := h.core.HandleMetaMapVerification(c, input)
	c.JSON(result.Code, result)
}

// HandleMetaMapIncNumberVerification handles the metamap inc number verification webhook
func (h *Handler) HandleMetaMapIncNumberVerification(c *gin.Context) {
	input, err := h.verifyMetaMapIncNumberVerification(c)
	if err != nil {
		h.log.Debug(">>>>>> HandleMetaMapIncNumberVerification : %v", err)
		result := response.BadRequest(err, constants.HttpStatusInvalidInput)
		c.JSON(result.Code, result)
		return
	}
	result := h.core.HandleMetaMapIncNumberVerification(c, input)
	c.JSON(result.Code, result)
}

// verifyMetaMapIncNumberVerification verifies the metamap inc number webhook request
func (h *Handler) verifyMetaMapIncNumberVerification(c *gin.Context) (*dtos.MetaMapCompanyInfo, error) {
	signature := c.GetHeader("x-signature")
	body := c.Copy().Request.Body
	buf := new(strings.Builder)
	_, err := io.Copy(buf, body)
	if err != nil {
		return nil, err
	}
	h.log.Debug(">>>>>>>> METMAP BODY : %v", buf.String())
	hash := helpers.HmacHashHex(h.config.MetaMapWebhookSecret, buf.String(), sha256.New)
	if hash != signature {
		//return nil, message.ErrInvalidSignatureKey
	}

	var reqBody dtos.MetaMapCompanyInfo
	err = json.Unmarshal([]byte(buf.String()), &reqBody)
	if err != nil {
		return nil, err
	}
	h.log.Debug(">>>>>> MetaMapWebhook REQUEST BODY : %v", reqBody)
	return &reqBody, nil
}

// HandleMetaMapBvnVerification handles the metamap bvn verification webhook
func (h *Handler) HandleMetaMapBvnVerification(c *gin.Context) {
	input, err := h.verifyMetaMapBVNVerification(c)
	if err != nil {
		h.log.Debug(">>>>>> HandleMetaMapBvnVerification : %v", err)
		result := response.BadRequest(err, constants.HttpStatusInvalidInput)
		c.JSON(result.Code, result)
		return
	}

	result := h.core.HandleMetaMapBvnVerification(c, input)
	c.JSON(result.Code, result)

}

// verifyMetaMapBVNVerification verifies the metamap bvn webhook request
func (h *Handler) verifyMetaMapBVNVerification(c *gin.Context) (*dtos.MetaMapBvnVerificationDto, error) {
	signature := c.GetHeader("x-signature")
	body := c.Copy().Request.Body
	buf := new(strings.Builder)
	_, err := io.Copy(buf, body)
	if err != nil {
		return nil, err
	}
	h.log.Debug(">>>>>>>> METMAP BODY : %v", buf.String())
	hash := helpers.HmacHashHex(h.config.MetaMapWebhookSecret, buf.String(), sha256.New)
	if hash != signature {
		//return nil, message.ErrInvalidSignatureKey
	}

	var reqBody dtos.MetaMapBvnVerificationDto
	err = json.Unmarshal([]byte(buf.String()), &reqBody)
	if err != nil {
		return nil, err
	}
	h.log.Debug(">>>>>> MetaMapWebhook REQUEST BODY : %v", reqBody)
	return &reqBody, nil
}

// HandleMetaMapTaxNumberVerification handles the metamap tax number verification webhook
func (h *Handler) HandleMetaMapTaxNumberVerification(c *gin.Context) {
	input, err := h.verifyMetaMapVerification(c)
	if err != nil {
		h.log.Debug(">>>>>> HandleMetaMapTaxNumberVerification : %v", err)
		result := response.BadRequest(err, constants.HttpStatusInvalidInput)
		c.JSON(result.Code, result)
		return
	}
	result := h.core.HandleMetaMapVerification(c, input)
	c.JSON(result.Code, result)
}

// HandleMetaMapDirectorVerification handles the metamap director verification webhook
func (h *Handler) HandleMetaMapDirectorVerification(c *gin.Context) {
	input, err := h.verifyMetaMapVerification(c)
	if err != nil {
		h.log.Debug(">>>>>> HandleMetaMapDirectorVerification : %v", err)
		result := response.BadRequest(err, constants.HttpStatusInvalidInput)
		c.JSON(result.Code, result)
		return
	}
	result := h.core.HandleMetaMapVerification(c, input)
	c.JSON(result.Code, result)
}

// verifyMetaMapVerification verifies the metamap webhook request
func (h *Handler) verifyMetaMapVerification(c *gin.Context) (*dtos.MetaMapVerificationDto, error) {
	signature := c.GetHeader("x-signature")
	body := c.Copy().Request.Body
	buf := new(strings.Builder)
	_, err := io.Copy(buf, body)
	if err != nil {
		return nil, err
	}
	h.log.Debug(">>>>>>>> METMAP BODY : %v", buf.String())
	hash := helpers.HmacHashHex(h.config.MetaMapWebhookSecret, buf.String(), sha256.New)
	if hash != signature {
		return nil, message.ErrInvalidSignatureKey
	}

	var reqBody dtos.MetaMapVerificationDto
	err = json.Unmarshal([]byte(buf.String()), &reqBody)
	if err != nil {
		return nil, err
	}
	h.log.Debug(">>>>>> MetaMapWebhook REQUEST BODY : %v", reqBody)
	return &reqBody, nil
}

// verifyFireBlocksTransactions verifies the fireblocks webhook request
func (h *Handler) verifyFireBlocksTransactions(c *gin.Context) (*dtos.FireBlocksTransactionEventDto, error) {
	signature := c.GetHeader("fireblocks-signature")
	signatureByte, err := base64.StdEncoding.DecodeString(signature)
	body := c.Copy().Request.Body
	buf := new(strings.Builder)
	_, err = io.Copy(buf, body)
	if err != nil {
		return nil, err
	}

	// h.log.Debug(">>>>>>>> FIREBLOCKS BODY : %v", buf.String())
	h.log.Debug(">>>>>>>> FIREBLOCKS HEADER : %s", signature)

	pemByte, err := helpers.Base64StringToByte(h.config.FireBlocksWebhookPrivateKey)
	// Load the RSA private key
	// privateKey, err := helpers.LoadPrivateKey([]byte(h.config.FireBlocksWebhookPrivateKey))
	if err != nil {
		return nil, err
	}
	// Load the RSA private key
	publicKey, err := helpers.LoadPublicKey(pemByte)
	if err != nil {
		h.log.Debug(">>>>>>>> LoadPublicKey Error : %v", err)
		return nil, err
	}

	// Compute SHA-512 hash of the eventBody
	hashed := sha512.Sum512([]byte(buf.String()))

	if err = rsa.VerifyPKCS1v15(publicKey, crypto.SHA512, hashed[:], signatureByte); err != nil {
		h.log.Debug(">>>>>>>> VerifyPKCS1v15 Error : %v", err)
		// !!! TODO return nil, message.ErrInvalidSignatureKey
	}

	var reqBody dtos.FireBlocksTransactionEventDto
	err = json.Unmarshal([]byte(buf.String()), &reqBody)
	if err != nil {
		return nil, err
	}
	h.log.Debug(">>>>>> FireBlockWebhook REQUEST BODY : %v", reqBody)
	return &reqBody, nil
}

// Anchor NUBAN
// HandleAnchorVirtualNubanWebhook handles the anchor virtual nuban webhooks
func (h *Handler) HandleAnchorVirtualNubanWebhook(c *gin.Context) {
	input, err := h.verifyAnchorVirtualNubanRequest(c)
	if err != nil {
		h.log.Debug(">>>>>> VirtualNubanWebhook : %v", err)
		result := response.BadRequest(err, constants.HttpStatusInvalidInput)
		c.JSON(result.Code, result)
		return
	}
	result := h.core.HandleVirtualNuban(c, input)
	h.log.Debug(">>>>>>>> VIRTUAL NUBAN WEBHOOK RESULT : %v", result)
	c.JSON(result.Code, result)
}

// verifyAnchorVirtualNubanRequest verifies the anchor virtual nuban webhook request
func (h *Handler) verifyAnchorVirtualNubanRequest(c *gin.Context) (*banking.AnchorVirtualNubanDto, error) {
	signature := c.GetHeader("x-anchor-signature")
	body := c.Copy().Request.Body
	buf := new(strings.Builder)
	_, err := io.Copy(buf, body)
	if err != nil {
		return nil, err
	}

	hash := helpers.HmacHashBase64(h.config.AnchorWebhookSecretKey, buf.String(), sha1.New)
	if hash != signature {
		return nil, message.ErrInvalidSignatureKey
	}
	var reqBody banking.AnchorVirtualNubanDto
	err = json.Unmarshal([]byte(buf.String()), &reqBody)
	if err != nil {
		return nil, err
	}
	return &reqBody, nil
}

// Anchor Account Funding
// HandleAnchorPaymentsWebhook handles the anchor payment webhooks
func (h *Handler) HandleAnchorPaymentsWebhook(c *gin.Context) {
	if !h.isFromAnchor(c) {
		result := response.BadRequest(message.ErrInvalidRequest, constants.HttpStatusInvalidInput)
		c.JSON(result.Code, result)
		return
	}

	var input banking.AnchorPaymentEventDto
	// bind input
	if err := c.BindJSON(&input); err != nil {
		result := response.BadRequest(err, constants.HttpStatusInvalidInput)
		c.JSON(result.Code, result)
		return
	}

	result := h.core.HandleAnchorPayments(c, &input)
	h.log.Debug(">>>>>>>> PAYMENT WEBHOOK RESULT : %v", result)
	c.JSON(result.Code, result)
}

// ANCHOR PAYOUT

// HandleAnchorPayoutWebhook handles the anchor payout webhooks
func (h *Handler) HandleAnchorPayoutWebhook(c *gin.Context) {
	if !h.isFromAnchor(c) {
		result := response.BadRequest(message.ErrInvalidRequest, constants.HttpStatusInvalidInput)
		c.JSON(result.Code, result)
		return
	}
	var input banking.AnchorNipEventDto
	// bind input
	if err := c.BindJSON(&input); err != nil {
		result := response.BadRequest(err, constants.HttpStatusInvalidInput)
		c.JSON(result.Code, result)
		return
	}
	result := h.core.HandleAnchorPayoutCompleted(c, &input.Data)
	h.log.Debug(">>>>>>>> PAYOUT WEBHOOK RESULT : %v", result)
	c.JSON(result.Code, result)
}

// ANCHOR CUSTOMER IDENTIFICATION

// HandleAnchorCustomerIdentificationWebhook handles the anchor customer identification webhooks
func (h *Handler) HandleAnchorCustomerIdentificationWebhook(c *gin.Context) {
	if !h.isFromAnchor(c) {
		result := response.BadRequest(message.ErrInvalidRequest, constants.HttpStatusInvalidInput)
		c.JSON(result.Code, result)
		return
	}
	var input banking.AnchorCustomerIdentification
	// bind input
	if err := c.BindJSON(&input); err != nil {
		result := response.BadRequest(err, constants.HttpStatusInvalidInput)
		c.JSON(result.Code, result)
		return
	}

	result := h.core.HandleAnchorCustomers(c, &input)
	h.log.Debug(">>>>>>>> CUSTOMER IDENTIFICATION WEBHOOK RESULT : %v", result)
	c.JSON(result.Code, result)
}
func (h *Handler) isFromAnchor(c *gin.Context) bool {
	return c.ClientIP() == h.config.AnchorIpAddress
}

// ANCHOR DOCUMENT
// HandleAnchorDocumentWebhook handles anchor document verification webhook
func (h *Handler) HandleAnchorDocumentWebhook(c *gin.Context) {
	if !h.isFromAnchor(c) {
		result := response.BadRequest(message.ErrInvalidRequest, constants.HttpStatusInvalidInput)
		c.JSON(result.Code, result)
		return
	}
	var input banking.AnchorDocumentVerificationDto
	// bind input
	if err := c.BindJSON(&input); err != nil {
		result := response.BadRequest(err, constants.HttpStatusInvalidInput)
		c.JSON(result.Code, result)
		return
	}
	result := h.core.HandleAnchorDocuments(c, &input)
	h.log.Debug(">>>>>>>> CUSTOMER DOCUMENT WEBHOOK RESULT : %v", result)
	c.JSON(result.Code, result)
}

// WEMA
// HandleWemaPaymentWebhook handles wema payment webhook
func (h *Handler) HandleWemaPaymentWebhook(c *gin.Context) {
	body := c.Copy().Request.Body
	buf := new(strings.Builder)
	_, err := io.Copy(buf, body)
	if err != nil {
		result := response.BadRequest(err, constants.HttpStatusInvalidInput)
		c.JSON(result.Code, result)
		return
	}
	h.log.Debug(">>>>>>>> WEMA PAYMENT WEBHOOK REQUEST : %v", buf.String())
	var input banking.WemaTransactionWebhookDto
	if err = json.Unmarshal([]byte(buf.String()), &input); err != nil {
		result := response.BadRequest(err, constants.HttpStatusInvalidInput)
		c.JSON(result.Code, result)
		return
	}

	result := h.core.HandleWemaPayments(c, &input)
	h.log.Debug(">>>>>>>> WEMA PAYMENT WEBHOOK RESULT : %v", result)
	c.JSON(result.Code, result)
}

// GLOBUS BANK
// HandleGlobusPaymentsWebhook handles the globus payment webhooks
func (h *Handler) HandleGlobusPaymentsWebhook(c *gin.Context) {
	var input banking.GlobusTransactionWebhookDto
	// bind input
	if err := c.BindJSON(&input); err != nil {
		result := response.BadRequest(err, constants.HttpStatusInvalidInput)
		c.JSON(result.Code, result)
		return
	}

	result := h.core.HandleGlobusPayments(c, &input)
	h.log.Debug(">>>>>>>> PAYMENT WEBHOOK RESULT : %v", result)
	c.JSON(result.Code, result)
}

// MAGMA SEND PAYOUT

// HandleMagmaSendPayoutWebhook handles the magma send payout webhooks
func (h *Handler) HandleMagmaSendPayoutWebhook(c *gin.Context) {
	//var input banking.MagmaSendPayoutWebhook
	// // bind input
	// if err := c.BindJSON(&input); err != nil {
	// 	result := response.BadRequest(err, constants.HttpStatusInvalidInput)
	// 	c.JSON(result.Code, result)
	// 	return
	// }
	input, err := h.verifyMagmaSendWebhook(c)
	if err != nil {
		result := response.BadRequest(err, constants.HttpStatusInvalidInput)
		c.JSON(result.Code, result)
		return
	}
	result := h.core.HandleMagmaSendPayoutCompleted(c, input)
	h.log.Debug(">>>>>>>> PAYOUT WEBHOOK RESULT : %v", result)
	c.JSON(result.Code, result)
}

// verifyMagmaSendWebhook verifies the magma send webhook request
func (h *Handler) verifyMagmaSendWebhook(c *gin.Context) (*banking.MagmaSendPayoutWebhook, error) {
	signature := c.GetHeader("X-OrizonPay-SIGNATURE")
	body := c.Copy().Request.Body
	buf := new(strings.Builder)
	_, err := io.Copy(buf, body)
	if err != nil {
		return nil, err
	}
	h.log.Debug(">>>>>>>> MAGMA SEND PAYOUT WEBHOOK BODY : %v", buf.String())
	hash := helpers.HmacHashHex(h.config.MagmaSendWebhookSecret, buf.String(), sha256.New)
	h.log.Debug(">>>>>>>> MAGMA SEND PAYOUT WEBHOOK SIGNATURE : %v", signature)
	h.log.Debug(">>>>>>>> MAGMA SEND PAYOUT WEBHOOK HASH : %v", hash)
	if hash != signature {
		return nil, message.ErrInvalidSignatureKey
	}
	var reqBody banking.MagmaSendPayoutWebhook
	err = json.Unmarshal([]byte(buf.String()), &reqBody)
	if err != nil {
		return nil, err
	}
	return &reqBody, nil
}
