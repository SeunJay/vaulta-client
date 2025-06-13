-- +goose Up
-- +goose StatementBegin
ALTER TABLE "business_providers" ALTER COLUMN "provider_id" TYPE varchar(100);
-- +goose StatementEnd

-- +goose Down
-- +goose StatementBegin
ALTER TABLE "business_providers" ALTER COLUMN "provider_id" TYPE uuid;
-- +goose StatementEnd
