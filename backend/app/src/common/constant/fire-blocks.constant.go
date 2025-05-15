package constant

import "strings"

type (
	EventKey        string
	FireBlocksEvent string
)

const (
	// EventKey
	EventKeyTransaction EventKey = "transaction"

	// FireBlocksEvent
	FireBlocksEventSubmitted FireBlocksEvent = "submitted"
	FireBlocksEventCompleted FireBlocksEvent = "completed"
	FireBlocksEventFailed    FireBlocksEvent = "failed"
	FireBlocksEventPending   FireBlocksEvent = "failed"
)

func (e EventKey) ToString() string {
	return string(e)
}

func (f FireBlocksEvent) ToString() string {
	return string(f)
}

func (f FireBlocksEvent) ToUpper() string {
	return strings.ToUpper(string(f))
}
