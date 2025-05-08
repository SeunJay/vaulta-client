package dtos

import "time"

// FireBlocksEventData the fire blocks webhook event data
type FireBlocksEventData struct {
	Id           string    `json:"id"`
	EventType    string    `json:"eventType"`
	EventVersion int       `json:"eventVersion"`
	ResourceId   string    `json:"resourceId"`
	CreatedAt    time.Time `json:"createdAt"`
	WorkSpaceId  string    `json:"workSpaceId"`
}

type FireBlocksTransactionData struct {
	FireBlocksEventData
	Data FireBlocksTransactionDetails `json:"data"`
}

type FireBlocksTransactionDetails struct {
	Id           string `json:"id"`
	ExternalTxId string `json:"externalTxId"`
	Status       string `json:"status"`
}
