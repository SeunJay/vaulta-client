-- +goose Up
-- +goose StatementBegin
alter table "collection_accounts"
    add column "collection_account_type" varchar default 'account',
    add column "wallet_address" text,
    add column "network" varchar(50);

alter table "collection_accounts"
    alter column "collection_account_type" set not null;

alter table "collection_accounts"
    alter column "account_type" drop not null,
    alter column "country" drop not null,
    alter column "account_name" drop not null,
    alter column "account_number" drop not null,
    alter column "bank_name" drop not null;
-- +goose StatementEnd

-- +goose Down
-- +goose StatementBegin
alter table "collection_accounts"
    alter column "account_type" set not null,
    alter column "country" set not null,
    alter column "account_name" set not null,
    alter column "account_number" set not null,
    alter column "bank_name" set not null;

alter table "collection_accounts"
    drop column if exists "network",
    drop column if exists "wallet_address",
    drop column if exists "collection_account_type";
-- +goose StatementEnd
