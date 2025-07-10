-- +goose Up
alter table system_rates
    rename column rate to system_rate;

alter table system_rates
    add column provider varchar default null,
    add column transaction_type varchar default null,
    add column market_rate double precision default null,
    add column fee_type varchar default null,
    add column fee double precision default null,
    add column percentage double precision default null,
    add column fee_cap double precision not null default 0,
    add column adjustment_type varchar default null,
    add column adjustment_direction varchar default null,
    add column adjustment_type_flat double precision default null,
    add column adjustment_type_percentage double precision default null;

-- +goose Down
alter table system_rates
    rename column system_rate to rate;

alter table system_rates
    drop column provider,
    drop column transaction_type,
    drop column market_rate,
    drop column fee_type,
    drop column fee,
    drop column percentage,
    drop column fee_cap,
    drop column adjustment_type,
    drop column adjustment_direction,
    drop column adjustment_type_flat,
    drop column adjustment_type_percentage;