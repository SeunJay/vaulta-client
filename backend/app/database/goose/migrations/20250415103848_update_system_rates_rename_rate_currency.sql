-- +goose Up
alter table system_rates
    rename column base_currency to rate_currency;

-- +goose Down
alter table system_rates
    rename column rate_currency to base_currency;
