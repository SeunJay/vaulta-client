-- +goose Up
alter table system_rates
    rename column from_currency to base_currency;

alter table system_rates
    alter column rate type double precision using rate::double precision;

alter table system_rates
    rename column to_currency to conversion_corridor;

alter table system_rates
    alter column conversion_corridor type varchar(10) using conversion_corridor::varchar(10);

alter table transactions
    alter column agreed_rate type double precision using agreed_rate::double precision;



-- +goose Down
alter table system_rates
    rename column base_currency to from_currency;

alter table system_rates
    alter column rate type bigint using rate::bigint;

alter table system_rates
    rename column conversion_corridor to to_currency;

alter table system_rates
    alter column to_currency type varchar(3) using to_currency::varchar(3);

alter table transactions
    alter column agreed_rate type bigint using agreed_rate::bigint;



