-- +goose Up
alter table system_rates
    add base_currency varchar(3);

alter table system_rates
    alter column rate type double precision using rate::double precision;

alter table transactions
    alter column agreed_rate type double precision using agreed_rate::double precision;



-- +goose Down
alter table system_rates
    drop base_currency;

alter table system_rates
    alter column rate type bigint using rate::bigint;

alter table transactions
    alter column agreed_rate type bigint using agreed_rate::bigint;



