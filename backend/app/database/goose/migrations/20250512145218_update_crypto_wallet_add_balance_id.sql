-- +goose Up
alter table crypto_wallets
    add balance_id uuid default null;

-- +goose Down
alter table crypto_wallets
    drop balance_id;
