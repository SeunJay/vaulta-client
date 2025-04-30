-- +goose Up
-- +goose StatementBegin
CREATE TABLE external_wallets
(
    id                 UUID PRIMARY KEY      DEFAULT gen_random_uuid(),
    business_id        UUID         NOT NULL,
    currency           VARCHAR(50)  NOT NULL,
    network            VARCHAR(50)  NOT NULL,
    wallet_name        VARCHAR(255) NOT NULL,
    provider_wallet_name        VARCHAR(255) NOT NULL,
    slug        VARCHAR(255) NOT NULL,
    reference        VARCHAR(255) NOT NULL,
    wallet_address     TEXT         NOT NULL,
    wallet_tag         VARCHAR(255),
    asset_id           VARCHAR(255),
    provider           VARCHAR(100) NOT NULL,
    compliance_status  VARCHAR(50)           default NULL,
    compliance_partner VARCHAR(100)          default NULL,
    status             VARCHAR(50)  NOT NULL DEFAULT 'pending',
    created_at         TIMESTAMP             default current_timestamp not null,
    deactivated_at     TIMESTAMP             default null,
    updated_at         TIMESTAMP             default null,
    deleted_at         TIMESTAMP             default null
);
-- +goose StatementEnd

-- +goose Down
-- +goose StatementBegin
drop table if exists external_wallets;
-- +goose StatementEnd
