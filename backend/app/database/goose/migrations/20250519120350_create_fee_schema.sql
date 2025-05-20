-- +goose Up
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

create table fees
(
    id               uuid
        constraint fees_pk primary key default uuid_generate_v4(),
    name             varchar(255)     not null,
    slug             varchar(255)     not null,
    description      text,
    provider         varchar(50)      not null,
    transaction_type varchar(50)      not null,
    fee_type         varchar(50)      not null,
    fee              double precision null,
    percentage       double precision null,
    status           varchar(50)      not null,
    cap              double precision not null,
    currency         varchar          not null,
    range            jsonb            null,
    sequence         integer          not null default 0,
    created_at       timestamp        not null default current_timestamp,
    updated_at       timestamp                 default null
);

-- +goose Down
drop table if exists fees;
