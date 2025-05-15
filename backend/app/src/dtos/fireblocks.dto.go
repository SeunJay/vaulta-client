package dtos

import "math/big"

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

	Type string                        `json:"type"`
	Data *FireBlocksTransactionDataDto `json:"data"`
}

// FireBlocksTransactionDataDto fireblocks transaction data dto
type FireBlocksTransactionDataDto struct {
	Id                    string                             `json:"id"`
	CreatedAt             int64                              `json:"createdAt"`
	LastUpdated           int64                              `json:"lastUpdated"`
	AssetId               string                             `json:"assetId"`
	Source                FireBlocksTransactionSourceDto     `json:"source"`
	Destination           FireBlocksTransactionSourceDto     `json:"destination"`
	Amount                *big.Float                         `json:"amount"`
	NetworkFee            *big.Float                         `json:"networkFee"`
	NetAmount             *big.Float                         `json:"networkAmount"`
	SourceAddress         string                             `json:"sourceAddress"`
	DestinationAddress    string                             `json:"destinationAddress"`
	Status                string                             `json:"status"`
	TxHash                string                             `json:"txHash"`
	SubStatus             string                             `json:"subStatus"`
	Operation             string                             `json:"operation"`
	FeeCurrency           string                             `json:"feeCurrency"`
	NumberOfConfirmations int64                              `json:"numberOfConfirmations"`
	AmountInfo            FireBlocksTransactionAmountInfoDto `json:"amountInfo"`
	FeeInfo               FireBlocksTransactionFeeInfoDto    `json:"feeInfo"`
	ExternalTxId          string                             `json:"externalTxId"`
	AssetType             string                             `json:"assetType"`
}

type FireBlocksTransactionSourceDto struct {
	Id      string `json:"id"`
	Type    string `json:"type"`
	Name    string `json:"name"`
	SubType string `json:"subType"`
}

type FireBlocksTransactionAmountInfoDto struct {
	Amount          string `json:"amount"`
	RequestedAmount string `json:"requestedAmount"`
	NetAmount       string `json:"netAmount"`
	AmountUSD       string `json:"amountUSD"`
}

type FireBlocksTransactionFeeInfoDto struct {
	NetworkFee string `json:"networkFee"`
	GasPrice   string `json:"gasPrice"`
}
