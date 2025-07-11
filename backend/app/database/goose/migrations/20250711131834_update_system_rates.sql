-- +goose Up
alter table system_rates
    drop column transaction_type;

alter table system_rates
    add column range jsonb default null;

-- +goose Down
alter table system_rates
    add column transaction_type varchar default null;

alter table system_rates
    drop column range;