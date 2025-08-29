-- +goose Up
-- +goose StatementBegin
alter table "collection_accounts"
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
alter table "collection_accounts"
    alter column "currency" type varchar(3) using "currency"::varchar(3);
-- +goose StatementEnd
