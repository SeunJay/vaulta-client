-- +goose Up
-- +goose StatementBegin
create table system_rates
(
    id            uuid
        constraint system_rates_pk primary key default uuid_generate_v4(),
    from_currency varchar(3) not null,
    rate          bigint     not null,
    to_currency   varchar(3) not null,
    created_at    timestamp  not null          default now()
);
-- +goose StatementEnd

-- +goose Down
-- +goose StatementBegin
drop table system_rates;
-- +goose StatementEnd
