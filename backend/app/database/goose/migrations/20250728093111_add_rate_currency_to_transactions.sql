-- +goose Up
alter table transactions
    add rate_currency varchar default 'NGN'::character varying;

-- +goose Down
alter table transactions
    drop rate_currency;
