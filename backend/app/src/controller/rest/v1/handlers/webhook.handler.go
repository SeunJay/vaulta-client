package handlers

import (
	"crypto/sha256"
	"encoding/json"
	"errors"
	"io"
	"strings"

	"backend.app/src/dtos"
	"github.com/Vaulta-Inc/go-internals/common/constants"
	"github.com/Vaulta-Inc/go-internals/common/helpers"
	"github.com/Vaulta-Inc/go-internals/response"
	"github.com/gin-gonic/gin"
)

func (h *Handler) HandleMetaMapBiometricsVerification(c *gin.Context) {
	_, err := h.verifyMetaMapBiometricsVerification(c)
	if err != nil {
		h.log.Debug(">>>>>> HandleMetaMapBiometricsVerification : %v", err)
		result := response.BadRequest(err, constants.HttpStatusInvalidInput)
		c.JSON(result.Code, result)

		return
	}
	//result := h.controller.HandlePayments(c, input)
	//h.log.Debug().Msgf(">>>>>>>> PAYMENT WEBHOOK RESULT : %v", result)
	c.JSON(200, gin.H{
		"message": "success",
	})
}

func (h *Handler) verifyMetaMapBiometricsVerification(c *gin.Context) (*dtos.MetaMapVerificationDto, error) {
	signature := c.GetHeader("x-signature")
	body := c.Copy().Request.Body
	buf := new(strings.Builder)
	_, err := io.Copy(buf, body)
	if err != nil {
		return nil, err
	}
	h.log.Debug(">>>>>>>> SECRET : %s", h.config.MetaMapBVWebhookSecret)
	h.log.Debug(">>>>>>>> body : %s", buf.String())
	hash := helpers.HmacHashHex(h.config.MetaMapBVWebhookSecret, buf.String(), sha256.New)
	h.log.Debug(">>>>>>>> HASH : %s", hash)
	h.log.Debug(">>>>>>>> SIGNATURE : %s", signature)
	if hash != signature {
		return nil, errors.New("invalid signature key")
	}

	var reqBody dtos.MetaMapVerificationDto
	err = json.Unmarshal([]byte(buf.String()), &reqBody)
	if err != nil {
		return nil, err
	}
	h.log.Debug(">>>>>> NipWebhook REQUEST BODY : %v", reqBody)
	return &reqBody, nil
}
