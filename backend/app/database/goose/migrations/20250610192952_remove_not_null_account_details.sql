-- +goose Up
-- +goose StatementBegin
ALTER TABLE "account_details" ALTER column "account_name" drop not null;
ALTER TABLE "account_details" ALTER column "account_number" drop not null;
ALTER TABLE "account_details" ALTER column "bank_name" drop not null;
ALTER TABLE "account_details" ALTER column "bank_address" drop not null;
-- +goose StatementEnd

-- +goose Down
-- +goose StatementBegin
ALTER TABLE "account_details" ALTER column "account_name" set not null;
ALTER TABLE "account_details" ALTER column "account_number" set not null;
ALTER TABLE "account_details" ALTER column "bank_name" set not null;
ALTER TABLE "account_details" ALTER column "bank_address" set not null;
-- +goose StatementEnd
