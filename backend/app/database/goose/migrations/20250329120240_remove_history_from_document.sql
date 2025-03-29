-- +goose Up
-- +goose StatementBegin
ALTER TABLE "documents" DROP COLUMN "document_decision_history";
-- +goose StatementEnd

-- +goose Down
-- +goose StatementBegin
 ALTER TABLE "documents" ADD COLUMN "document_decision_history" jsonb not null,  ;
-- +goose StatementEnd
