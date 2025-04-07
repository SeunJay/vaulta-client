-- +goose Up
-- +goose StatementBegin
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

CREATE TABLE counterparties
(
    id                uuid PRIMARY KEY     DEFAULT gen_random_uuid(),
    business_id       uuid        NOT NULL,
    commission_rep_id uuid        NOT NULL,
    commission_id     uuid        NOT NULL,
    short_name        varchar(50) NOT NULL UNIQUE,
    copy_emails       varchar[],
    created_at        timestamp   NOT NULL DEFAULT current_timestamp,
    updated_at        timestamp            DEFAULT NULL
);


CREATE TABLE commissions
(
    id          uuid PRIMARY KEY          DEFAULT gen_random_uuid(),
    name        varchar(100)     NOT NULL,
    description text             NOT NULL,
    type        varchar(100)     NOT NULL,
    commission  double precision NOT NULL,
    cap         double precision NOT NULL,
    status      varchar          NOT NULL,
    created_at  timestamp        NOT NULL DEFAULT current_timestamp,
    updated_at  timestamp                 DEFAULT NULL
);

CREATE TABLE collection_accounts
(
    id                      uuid PRIMARY KEY      DEFAULT gen_random_uuid(),
    account_type            varchar(100) NOT NULL,
    currency                varchar(10)  NOT NULL,
    country                 varchar(100) NOT NULL,
    account_name            varchar      NOT NULL,
    account_number          varchar(100) NOT NULL,
    bank_name               varchar      NOT NULL,
    bank_address            varchar,
    country_account_type    varchar(100),
    country_code_type       varchar(100) NOT NULL,
    country_code            varchar(100) NOT NULL,
    intl_transfer_code_type varchar(100),
    intl_transfer_code      varchar(100),
    status                  varchar      NOT NULL,
    created_at              timestamp    NOT NULL DEFAULT current_timestamp,
    updated_at              timestamp             DEFAULT NULL
);

CREATE TABLE commission_reps
(
    id            uuid PRIMARY KEY      DEFAULT gen_random_uuid(),
    commission_id uuid,
    full_name     varchar(255) NOT NULL,
    email         varchar      NOT NULL,
    "group"       varchar(100) NOT NULL,
    country       varchar(100) NOT NULL,
    phone_number  varchar(50)  NOT NULL UNIQUE,
    is_global_rep boolean      NOT NULL,
    created_at    timestamp    NOT NULL DEFAULT current_timestamp,
    updated_at    timestamp             DEFAULT NULL
);

CREATE UNIQUE INDEX commission_reps_email_unique_index ON commission_reps (LOWER(email));
-- +goose StatementEnd

-- +goose Down
-- +goose StatementBegin
DROP TABLE counterparties;
DROP TABLE commissions;
DROP TABLE collection_accounts;
DROP INDEX commission_reps_email_unique_index;
DROP TABLE commission_reps;
-- +goose StatementEnd
