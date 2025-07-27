-- +goose Up
-- +goose StatementBegin
ALTER table "account_details" ADD column "business_id" uuid default null;
ALTER table "account_details" ADD column "currency" varchar default 'NGN';
ALTER table "account_details" ADD column "settlement_account_id" varchar default null;
ALTER table "account_details" ADD column "settlement_account_type" varchar default null;
ALTER table "account_details" RENAME column "provider_reference" TO "virtual_account_id";

-- +goose StatementEnd

-- +goose Down
-- +goose StatementBegin
ALTER table "account_details" DROP column "business_id"
ALTER table "account_details" DROP column "currency"
ALTER table "account_details" DROP column "settlement_account_id"
ALTER table "account_details" DROP column "settlement_account_type"
ALTER table "account_details" RENAME column "virtual_account_id" TO "provider_reference";
-- +goose StatementEnd
