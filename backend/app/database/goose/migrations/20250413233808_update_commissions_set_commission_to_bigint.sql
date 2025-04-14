-- +goose Up
alter table commissions
    alter column cap type bigint using cap::bigint;

-- +goose Down
alter table commissions
    alter column cap type double precision using cap::double precision;
