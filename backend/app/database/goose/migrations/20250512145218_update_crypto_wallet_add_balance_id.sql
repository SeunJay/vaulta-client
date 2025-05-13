-- +goose Up
alter table crypto_wallets
    add balance_id uuid default uuid_nil();

alter table crypto_wallets
    alter column balance_id set not null;

alter table crypto_wallets
    alter column balance_id drop default;

-- +goose Down
alter table crypto_wallets
    drop balance_id;
