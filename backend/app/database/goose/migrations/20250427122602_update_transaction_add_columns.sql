-- +goose Up
-- +goose StatementBegin
-- let's add the new columns
ALTER TABLE transactions
    ADD COLUMN source varchar,
    ADD COLUMN source_id uuid,
    ADD COLUMN destination varchar,
    ADD COLUMN destination_id uuid,
    ADD COLUMN from_network varchar,
    ADD COLUMN to_network varchar,
    ADD COLUMN notes varchar;

--  drop not null constraints
ALTER TABLE transactions
    ALTER COLUMN to_account_name DROP NOT NULL,
    ALTER COLUMN to_account_number DROP NOT NULL,
    ALTER COLUMN to_bank_name DROP NOT NULL,
    ALTER COLUMN to_bank_address DROP NOT NULL,
    ALTER COLUMN to_country_code DROP NOT NULL,
    ALTER COLUMN agreed_rate DROP NOT NULL,
    ALTER COLUMN expires_at DROP NOT NULL;

-- cater for crypto assets
alter table transactions
    alter column from_currency type varchar using from_currency::varchar,
    alter column to_currency type varchar using to_currency::varchar;
-- +goose StatementEnd

-- +goose Down
-- +goose StatementBegin
-- restore currency column types
ALTER TABLE transactions
    ALTER COLUMN from_currency TYPE varchar(3) USING substring(from_currency from 1 for 3),
    ALTER COLUMN to_currency TYPE varchar(3) USING substring(to_currency from 1 for 3);

-- restore NOT NULL constraints
ALTER TABLE transactions
    ALTER COLUMN to_account_name SET NOT NULL,
    ALTER COLUMN to_account_number SET NOT NULL,
    ALTER COLUMN to_bank_name SET NOT NULL,
    ALTER COLUMN to_bank_address SET NOT NULL,
    ALTER COLUMN to_country_code SET NOT NULL,
    ALTER COLUMN agreed_rate SET NOT NULL,
    ALTER COLUMN expires_at SET NOT NULL;

-- drop the new columns
ALTER TABLE transactions
    DROP COLUMN IF EXISTS source,
    DROP COLUMN IF EXISTS source_id,
    DROP COLUMN IF EXISTS destination,
    DROP COLUMN IF EXISTS destination_id,
    DROP COLUMN IF EXISTS from_network,
    DROP COLUMN IF EXISTS to_network,
    DROP COLUMN IF EXISTS notes;
-- +goose StatementEnd
