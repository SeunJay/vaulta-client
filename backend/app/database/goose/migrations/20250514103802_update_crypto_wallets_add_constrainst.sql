-- +goose Up
alter table crypto_wallets
    add constraint crypto_wallets_balances_id_fk
        foreign key (balance_id) references balances;

-- +goose Down
-- +goose StatementBegin
SELECT 'down SQL query';
-- +goose StatementEnd
