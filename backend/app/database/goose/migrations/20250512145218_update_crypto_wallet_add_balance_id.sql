-- +goose Up
alter table crypto_wallets
    add balance_id uuid default uuid_nil();

-- +goose Down
alter table crypto_wallets
    drop balance_id;
