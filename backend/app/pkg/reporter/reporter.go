package reporter

import "backend.app/pkg/logger"

// Reporter is the reporter object
type Reporter struct {
	log *logger.Logger
}

// NewReporter instantiates a new reporter
func NewReporter(log *logger.Logger) *Reporter {
	return &Reporter{
		log: log,
	}
}

// Error reports an error
func (r *Reporter) Error(err error, source string) {
	r.log.Debug(">>>>>> %s : %v >>>>>>", source, err)
}
