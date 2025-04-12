package model

import (
	"encoding/json"
	"time"

	"github.com/Vaulta-Inc/go-internals/models"
	"github.com/google/uuid"
)

type AuditLog struct {
	Id         uuid.UUID       `json:"id" gorm:"column:id;PRIMARY_KEY;type:uuid;default:gen_random_uuid()"`
	BusinessId uuid.UUID       `json:"business_id"`
	ActorId    uuid.UUID       `json:"actor_id,omitempty"`
	ActorRole  string          `json:"actor_role,omitempty"`
	Action     string          `json:"action,omitempty"`
	ObjectRef  string          `json:"object_ref,omitempty"`
	ObjectId   uuid.UUID       `json:"object_id,omitempty"`
	IpAddress  string          `json:"ip_address,omitempty"`
	Os         string          `json:"os,omitempty"`
	Device     string          `json:"device,omitempty"`
	Location   string          `json:"location,omitempty"`
	LogData    json.RawMessage `json:"log_data,omitempty"`
	CreatedAt  time.Time       `json:"created_at"`
}

type AuditSource struct {
	IpAddress string      `json:"ipAddress"`
	Client    interface{} `json:"client"`
	Os        interface{} `json:"os"`
	Device    string      `json:"device"`
	Bot       interface{} `json:"bot"`
	Location  interface{} `json:"location"`
}

type AuditLogsResponse struct {
	AuditLogs []*AuditLog       `json:"audit_logs"`
	PageInfo  models.PagingInfo `json:"page_info"`
}
