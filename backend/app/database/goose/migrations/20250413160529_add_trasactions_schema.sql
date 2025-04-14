-- +goose Up
create table transactions
(
    id                         uuid
        constraint transactions_pk primary key       default uuid_generate_v4(),
    business_id                uuid         not null,
    collection_account_id      uuid                  default null,
    system_rate_id             uuid         not null,
    reference                       text         not null,
    channel                    varchar      not null,
    mode                       varchar      not null,
    transaction_type           varchar      not null,
    status                     varchar      not null,
    from_amount                bigint       not null,
    from_currency              varchar(3)   not null,
    to_amount                  bigint       not null,
    to_currency                varchar(3)   not null,
    to_account_name            varchar      not null,
    to_account_number          varchar      not null,
    to_bank_name               varchar      not null,
    to_bank_address            varchar(255) not null,
    to_country_code            varchar(3) not null,
    to_country_account_type    varchar               default null,
    to_country_transfer_code_type       varchar               default null,
    to_country_transfer_code            varchar               default null,
    to_intl_transfer_code_type varchar               default null,
    to_intl_transfer_code      varchar               default null,
    agreed_rate                bigint       not null,
    expires_at                 timestamp    not null,
    created_at                 timestamp    not null default now(),
    updated_at                 timestamp             default null
);

alter table transactions
    add foreign key (business_id) references businesses (id);

-- +goose Down
-- +goose StatementBegin
drop table transactions;
-- +goose StatementEnd
