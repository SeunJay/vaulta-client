-- +goose Up
-- +goose StatementBegin
ALTER table "transactions" ALTER column "system_rate_id" drop not null;
-- +goose StatementEnd

-- +goose Down
-- +goose StatementBegin
ALTER TABLE "transactions" ADD COLUMN "system_rate_id" uuid not null;
-- +goose StatementEnd
