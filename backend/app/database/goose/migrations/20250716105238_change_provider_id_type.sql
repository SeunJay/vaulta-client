-- +goose Up
-- +goose StatementBegin
ALTER TABLE "provider_documents" ALTER COLUMN "provider_id" TYPE varchar(100);
-- +goose StatementEnd

-- +goose Down
-- +goose StatementBegin
ALTER TABLE "provider_documents" ALTER COLUMN "provider_id" TYPE uuid;
-- +goose StatementEnd
