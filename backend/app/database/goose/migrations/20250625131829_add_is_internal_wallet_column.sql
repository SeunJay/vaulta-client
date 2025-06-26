-- +goose Up
alter table external_wallets
    add is_internal_wallet bool default null;

-- +goose Down
alter table external_wallets
    drop is_internal_wallet;
