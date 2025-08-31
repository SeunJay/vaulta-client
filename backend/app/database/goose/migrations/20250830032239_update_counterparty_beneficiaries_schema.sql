-- +goose Up
-- +goose StatementBegin
alter table "counterparty_beneficiaries"
    add column "payment_method" varchar(100),
    add column "routing_number" varchar(100),
    add column "swift_code" varchar(100),
    add column "bank_code" varchar(100),
    add column "sort_code" varchar(100),
    add column "address" varchar,
    add column "state" varchar(100),
    add column "city" varchar(100),
    add column "email" varchar,
    add column "zip_code" varchar(20);

alter table "counterparty_beneficiaries"
    drop column "country_account_type",
    drop column "country_transfer_code_type",
    drop column "country_transfer_code",
    drop column "intl_transfer_code_type",
    drop column "intl_transfer_code";
-- +goose StatementEnd

-- +goose Down
-- +goose StatementBegin
alter table "counterparty_beneficiaries"
    drop column "payment_method",
    drop column "routing_number",
    drop column "swift_code",
    drop column "bank_code",
    drop column "sort_code",
    drop column "address",
    drop column "state",
    drop column "city",
    drop column "email",
    drop column "zip_code";

-- add back the removed columns
alter table "counterparty_beneficiaries"
    add column "country_account_type" varchar(100),
    add column "country_transfer_code_type" varchar(100),
    add column "country_transfer_code" varchar(100),
    add column "intl_transfer_code_type" varchar(100),
    add column "intl_transfer_code" varchar(100);
-- +goose StatementEnd
