-- +goose Up
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

CREATE TABLE accounts
(
    id                 uuid PRIMARY KEY      DEFAULT gen_random_uuid(),
    business_id        uuid         NOT NULL,
    balance_id          uuid  NOT NULL,
    default_account_details_id          uuid  default NULL,
    currency            VARCHAR(50)  NOT NULL,
    status        VARCHAR(50) NOT NULL,
    created_at         TIMESTAMP             default current_timestamp not null,
    updated_at         TIMESTAMP             default null
);

CREATE TABLE account_details
(
    id                 uuid PRIMARY KEY      DEFAULT gen_random_uuid(),
    account_id        uuid         NOT NULL,
    provider            VARCHAR(50)  NOT NULL,
    provider_reference            text  NOT NULL,
    account_type            varchar(100) NOT NULL,
    country                 varchar(100) NOT NULL,
    account_name            varchar      NOT NULL,
    account_number          varchar(100) NOT NULL,
    bank_name               varchar      NOT NULL,
    bank_address            varchar,
    country_account_type    varchar(100),
    country_transfer_code_type       varchar(100) NOT NULL,
    country_transfer_code            varchar(100) NOT NULL,
    intl_transfer_code_type varchar(100),
    intl_transfer_code      varchar(100),
    created_at         TIMESTAMP             default current_timestamp not null,
    updated_at         TIMESTAMP             default null
);

-- add indexes for foreign keys
CREATE INDEX idx_accounts_business_id ON accounts(business_id);
CREATE INDEX idx_accounts_balance_id ON accounts(balance_id);
CREATE INDEX idx_accounts_default_account_details_id ON accounts(default_account_details_id);

-- add foreign keys with appropriate actions
ALTER TABLE accounts ADD CONSTRAINT fk_accounts_business_id
    FOREIGN KEY (business_id) REFERENCES businesses (id) ON DELETE RESTRICT;
ALTER TABLE accounts ADD CONSTRAINT fk_accounts_balance_id
    FOREIGN KEY (balance_id) REFERENCES balances (id) ON DELETE RESTRICT;
ALTER TABLE account_details ADD CONSTRAINT fk_account_details_account_id
    FOREIGN KEY (account_id) REFERENCES accounts (id) ON DELETE CASCADE;


-- +goose Down
ALTER TABLE account_details DROP CONSTRAINT IF EXISTS fk_account_details_account_id;
ALTER TABLE accounts DROP CONSTRAINT IF EXISTS fk_accounts_balance_id;
ALTER TABLE accounts DROP CONSTRAINT IF EXISTS fk_accounts_business_id;

-- Drop indexes
DROP INDEX IF EXISTS idx_accounts_business_id;
DROP INDEX IF EXISTS idx_accounts_balance_id;
DROP INDEX IF EXISTS idx_accounts_default_account_details_id;

drop table if exists account_details;
drop table if exists accounts;
