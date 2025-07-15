-- +goose Up
alter table system_rates
    add fee_currency varchar default null;

-- +goose Down
alter table system_rates
    drop fee_currency;
