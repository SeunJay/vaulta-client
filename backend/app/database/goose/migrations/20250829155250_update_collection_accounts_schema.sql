-- +goose Up
-- +goose StatementBegin
alter table "collection_accounts"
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

alter table "collection_accounts"
    drop column "country_account_type",
    drop column "country_transfer_code_type",
    drop column "country_transfer_code",
    drop column "intl_transfer_code_type",
    drop column "intl_transfer_code",
    alter column "currency" type varchar using "currency"::varchar;
-- +goose StatementEnd

-- +goose Down
-- +goose StatementBegin
alter table "collection_accounts"
    drop column if exists payment_method,
    drop column if exists routing_number,
    drop column if exists swift_code,
    drop column if exists bank_code,
    drop column if exists sort_code,
    drop column if exists address,
    drop column if exists state,
    drop column if exists city,
    drop column if exists email,
    drop column if exists zip_code;

alter table "collection_accounts"
    add column "country_account_type" varchar(100),
    add column "country_transfer_code_type" varchar(100),
    add column "country_transfer_code" varchar(100),
    add column "intl_transfer_code_type" varchar(100),
    add column "intl_transfer_code" varchar(100),
    alter column "currency" type varchar(3) using "currency"::varchar(3);
-- +goose StatementEnd
