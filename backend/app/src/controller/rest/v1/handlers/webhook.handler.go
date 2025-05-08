package handlers

import (
	"crypto"
	"crypto/rand"
	"crypto/rsa"
	"crypto/sha256"
	"crypto/sha512"
	"encoding/base64"
	"encoding/json"
	"errors"
	"io"
	"strings"

	"github.com/Vaulta-Inc/go-internals/common/constants"
	"github.com/Vaulta-Inc/go-internals/common/helpers"
	"github.com/Vaulta-Inc/go-internals/response"
	"github.com/gin-gonic/gin"

	"backend.app/src/dtos"
)

func (h *Handler) HandleFireBlockTransaction(c *gin.Context) {
	input, err := h.verifyFireBlocksTransactions(c)
	if err != nil {
		h.log.Debug(">>>>>> HandleFireBlockTransaction : %v", err)
		result := response.BadRequest(err, constants.HttpStatusInvalidInput)
		c.JSON(result.Code, result)
		return
	}

	result := h.core.HandleFireBlockTransaction(c, input)
	c.JSON(result.Code, result)
}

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

func (h *Handler) HandleMetaMapIncNumberVerification(c *gin.Context) {
	// MetaMapCompanyInfo
	var input dtos.MetaMapCompanyInfo
	// bind input
	if err := c.BindJSON(&input); err != nil {
		result := response.BadRequest(err, constants.HttpStatusInvalidInput)
		c.JSON(result.Code, result)
		return
	}
	// !!! TODO verify using whitelisting
	// input, err := h.verifyMetaMapVerification(c)

	result := h.core.HandleMetaMapIncNumberVerification(c, &input)
	c.JSON(result.Code, result)
}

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
	// h.log.Debug(">>>>>>>> HASH : %s", hash)
	// h.log.Debug(">>>>>>>> SIGNATURE : %s", signature)
	if hash != signature {
		return nil, errors.New("invalid signature key")
	}

	var reqBody dtos.MetaMapVerificationDto
	err = json.Unmarshal([]byte(buf.String()), &reqBody)
	if err != nil {
		return nil, err
	}
	h.log.Debug(">>>>>> MetaMapWebhook REQUEST BODY : %v", reqBody)
	return &reqBody, nil
}

func (h *Handler) verifyFireBlocksTransactions(c *gin.Context) (*dtos.FireBlocksTransactionData, error) {
	signature := c.GetHeader("signature")
	body := c.Copy().Request.Body
	buf := new(strings.Builder)
	_, err := io.Copy(buf, body)
	if err != nil {
		return nil, err
	}

	h.log.Debug(">>>>>>>> FireBlock BODY : %v", buf.String())
	// Load the RSA private key
	privateKey, err := helpers.LoadPrivateKey([]byte(h.config.FireBlocksWebhookPrivateKey))
	if err != nil {
		return nil, err
	}

	// Compute SHA-512 hash of the eventBody
	hashed := sha512.Sum512([]byte(buf.String()))
	// Sign the hash using RSA and PKCS#1 v1.5
	hash, err := rsa.SignPKCS1v15(rand.Reader, privateKey, crypto.SHA512, hashed[:])
	if err != nil {
		return nil, err
	}

	// Base64 encode the signature
	encodedSignature := base64.StdEncoding.EncodeToString(hash)
	h.log.Debug(">>>>>>>> ENCODED SIGNATURE : %s", encodedSignature)
	h.log.Debug(">>>>>>>> SIGNATURE : %s", signature)
	if encodedSignature != signature {
		return nil, errors.New("invalid signature key")
	}

	var reqBody dtos.FireBlocksTransactionData
	err = json.Unmarshal([]byte(buf.String()), &reqBody)
	if err != nil {
		return nil, err
	}
	h.log.Debug(">>>>>> FireBlockWebhook REQUEST BODY : %v", reqBody)
	return &reqBody, nil
}
