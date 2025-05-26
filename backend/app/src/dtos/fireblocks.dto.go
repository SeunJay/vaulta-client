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

	Type      string                        `json:"type"`
	TenantId  string                        `json:"tenantId"`
	Timestamp int64                         `json:"timestamp"`
	Data      *FireBlocksTransactionDataDto `json:"data"`
}

// FireBlocksTransactionDataDto fireblocks transaction data dto
type FireBlocksTransactionDataDto struct {
	Id                            string                             `json:"id"`
	CreatedAt                     int64                              `json:"createdAt"`
	LastUpdated                   int64                              `json:"lastUpdated"`
	AssetId                       string                             `json:"assetId"`
	Source                        FireBlocksTransactionSourceDto     `json:"source"`
	Destination                   FireBlocksTransactionSourceDto     `json:"destination"`
	Amount                        float64                            `json:"amount"`
	NetworkFee                    float64                            `json:"networkFee"`
	NetAmount                     float64                            `json:"networkAmount"`
	SourceAddress                 string                             `json:"sourceAddress"`
	DestinationAddress            string                             `json:"destinationAddress"`
	DestinationAddressDescription string                             `json:"destinationAddressDescription"`
	DestinationTag                string                             `json:"destinationTag"`
	Status                        string                             `json:"status"`
	TxHash                        string                             `json:"txHash"`
	SubStatus                     string                             `json:"subStatus"`
	SignedBy                      []string                           `json:"signedBy"`
	CreatedBy                     string                             `json:"createdBy"`
	RejectedBy                    string                             `json:"rejectedBy"`
	AmountUSD                     float64                            `json:"amountUSD"`
	AddressType                   string                             `json:"addressType"`
	Note                          string                             `json:"note"`
	ExchangeTxId                  string                             `json:"exchangeTxId"`
	RequestedAmount               float64                            `json:"requestedAmount"`
	FeeCurrency                   string                             `json:"feeCurrency"`
	Operation                     string                             `json:"operation"`
	CustomerRefId                 interface{}                        `json:"customerRefId"`
	NumOfConfirmations            int                                `json:"numOfConfirmations"`
	AmountInfo                    FireBlocksTransactionAmountInfoDto `json:"amountInfo"`
	FeeInfo                       FireBlocksTransactionFeeInfoDto    `json:"feeInfo"`
	Destinations                  []interface{}                      `json:"destinations"`
	ExternalTxId                  string                             `json:"externalTxId"`
	BlockInfo                     FireBlocksTransactionBlockInfoDto  `json:"blockInfo"`
	SignedMessages                []interface{}                      `json:"signedMessages"`
	Index                         int                                `json:"index"`
	AssetType                     string                             `json:"assetType"`
	BlockchainIndex               string                             `json:"blockchainIndex"`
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

type FireBlocksTransactionBlockInfoDto struct {
	BlockHeight string `json:"blockHeight"`
	BlockHash   string `json:"blockHash"`
}
