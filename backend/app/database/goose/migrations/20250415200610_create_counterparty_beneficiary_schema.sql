-- +goose Up
create table counterparty_beneficiaries
(
    id                         uuid
        constraint counterparty_beneficiaries_pk primary key default uuid_generate_v4(),
    counterparty_id            uuid         not null,
    account_type               varchar(100) not null,
    currency                   varchar(3)   not null,
    country                    varchar(100) not null,
    account_name               varchar      not null,
    account_number             varchar(100) not null,
    bank_name                  varchar      not null,
    bank_address               varchar      not null,
    country_account_type       varchar(100),
    country_transfer_code_type varchar(100),
    country_transfer_code      varchar(100),
    intl_transfer_code_type    varchar(100),
    intl_transfer_code         varchar(100),
    status                     varchar      not null,
    created_at                 timestamp    not null         default now(),
    updated_at                 timestamp
);

-- +goose Down
-- +goose StatementBegin
drop table counterparty_beneficiaries;
-- +goose StatementEnd
