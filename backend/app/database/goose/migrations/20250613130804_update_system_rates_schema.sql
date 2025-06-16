-- +goose Up
alter table system_rates
    alter column from_currency type varchar using from_currency::varchar;

alter table system_rates
    alter column to_currency type varchar using to_currency::varchar;

alter table system_rates
    alter column rate_currency type varchar using rate_currency::varchar;


-- +goose Down
alter table system_rates
    alter column from_currency type varchar(3) using from_currency::varchar(3);

alter table system_rates
    alter column to_currency type varchar(3) using to_currency::varchar(3);

alter table system_rates
    alter column rate_currency type varchar(3) using rate_currency::varchar(3);


