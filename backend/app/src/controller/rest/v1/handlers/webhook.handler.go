package handlers

import (
	"crypto/sha256"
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

func (h *Handler) HandleMetaMapBiometricsVerification(c *gin.Context) {
	input, err := h.verifyMetaMapBiometricsVerification(c)
	if err != nil {
		h.log.Debug(">>>>>> HandleMetaMapBiometricsVerification : %v", err)
		result := response.BadRequest(err, constants.HttpStatusInvalidInput)
		c.JSON(result.Code, result)
		return
	}
	h.log.Debug(">>>>>>>> METMAP WEBHOOK RESULT : %v", input)
	result := h.core.HandleMetaMapVerification(c, input)
	c.JSON(result.Code, result)
}

func (h *Handler) HandleMetaMapBusinessVerification(c *gin.Context) {
	input, err := h.verifyMetaMapBusinessVerification(c)
	if err != nil {
		h.log.Debug(">>>>>> HandleMetaMapBiometricsVerification : %v", err)
		result := response.BadRequest(err, constants.HttpStatusInvalidInput)
		c.JSON(result.Code, result)
		return
	}
	h.log.Debug(">>>>>>>> METMAP WEBHOOK RESULT : %v", input)
	result := h.core.HandleMetaMapVerification(c, input)
	c.JSON(result.Code, result)
}

func (h *Handler) verifyMetaMapBiometricsVerification(c *gin.Context) (*dtos.MetaMapVerificationDto, error) {
	signature := c.GetHeader("x-signature")
	body := c.Copy().Request.Body
	buf := new(strings.Builder)
	_, err := io.Copy(buf, body)
	if err != nil {
		return nil, err
	}
	hash := helpers.HmacHashHex(h.config.MetaMapBioVerificationWebhookSecret, buf.String(), sha256.New)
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

func (h *Handler) verifyMetaMapBusinessVerification(c *gin.Context) (*dtos.MetaMapVerificationDto, error) {
	signature := c.GetHeader("x-signature")
	body := c.Copy().Request.Body
	buf := new(strings.Builder)
	_, err := io.Copy(buf, body)
	if err != nil {
		return nil, err
	}
	hash := helpers.HmacHashHex(h.config.MetaMapBusinessVerificationWebhookSecret, buf.String(), sha256.New)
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
