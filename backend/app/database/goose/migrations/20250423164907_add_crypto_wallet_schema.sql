-- +goose Up
-- +goose StatementBegin
CREATE TABLE crypto_wallets
(
    id                 uuid
        constraint crypto_wallets_pk primary key DEFAULT uuid_generate_v4(),
    business_id        uuid                 not null,
    provider_reference varchar(255)         not null,
    asset_id           varchar(255)         not null,
    provider           varchar(100)         not null,
    wallet_address     text                 not null,
    legacy_address     text                 default null,
    display_name       varchar(255)         not null,
    display_symbol     varchar(50)          not null,
    network            varchar(50)          not null,
    status             varchar(50)          not null,
    created_at         timestamp            default current_timestamp not null,
    updated_at         timestamp            default null
);
-- +goose StatementEnd

-- +goose Down
-- +goose StatementBegin
drop table crypto_wallets;
-- +goose StatementEnd
