-- +goose Up
-- +goose StatementBegin
alter table "counterparty_beneficiaries"
    add column "counterparty_beneficiary_type" varchar default 'account',
    add column "wallet_address" text,
    add column "network" varchar(50);

alter table "counterparty_beneficiaries"
    alter column "counterparty_beneficiary_type" set not null;

alter table "counterparty_beneficiaries"
    alter column "account_type" drop not null,
    alter column "country" drop not null,
    alter column "account_name" drop not null,
    alter column "account_number" drop not null,
    alter column "bank_name" drop not null,
    alter column "bank_address" drop not null,
alter column "currency" type varchar using "currency"::varchar;
-- +goose StatementEnd

-- +goose Down
-- +goose StatementBegin
alter table "counterparty_beneficiaries"
    alter column "account_type" set not null,
    alter column "country" set not null,
    alter column "account_name" set not null,
    alter column "account_number" set not null,
    alter column "bank_name" set not null,
    alter column "bank_address" set not null,
    alter column "currency" type varchar(3) using "currency"::varchar(3);

alter table "counterparty_beneficiaries"
    drop column if exists "network",
    drop column if exists "wallet_address",
    drop column if exists "counterparty_beneficiary_type";
-- +goose StatementEnd
