-- +goose Up
-- +goose StatementBegin
alter table commissions
    alter column cap type double precision using cap::double precision;
-- +goose StatementEnd

-- +goose Down
-- +goose StatementBegin
alter table commissions
    alter column cap type bigint using cap::bigint;
-- +goose StatementEnd
