package dtos

// FireBlocksTransactionEventDto the fireblocks transactions event data transfer object
type FireBlocksTransactionEventDto struct {
	Title               string `json:"title"`
	Event               string `json:"event"`
	Description         string `json:"description"`
	Workspace           string `json:"workspace"`
	Subject             string `json:"subject"`
	User                string `json:"user"`
	UserId              string `json:"userId"`
	EventKey            string `json:"eventKey"`
	NotificationSubject string `json:"notificationSubject"`
	TxnId               string `json:"txnId"`
	Asset               string `json:"asset"`
	Amount              string `json:"amount"`
	Note                string `json:"note"`
	SourceName          string `json:"sourceName"`
	DestName            string `json:"destName"`
	DestType            string `json:"destType"`
	Category            string `json:"category"`
}
