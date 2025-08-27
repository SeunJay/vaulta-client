-- +goose Up
alter table "collection_accounts"
    add "wallet_name" varchar default null;

alter table "counterparty_beneficiaries"
    add "wallet_name" varchar default null;

-- +goose Down
alter table "collection_accounts"
    drop "wallet_name";

alter table "counterparty_beneficiaries"
    drop "wallet_name";
