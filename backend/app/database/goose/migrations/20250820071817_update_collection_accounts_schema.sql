-- +goose Up
ALTER TABLE public.collection_accounts
    ADD COLUMN collection_account_type VARCHAR(20) DEFAULT 'account',
    ADD COLUMN wallet_address TEXT,
    ADD COLUMN network VARCHAR(50);

UPDATE public.collection_accounts
SET collection_account_type = 'account'
WHERE collection_account_type IS NULL OR collection_account_type = '';

ALTER TABLE public.collection_accounts
    ALTER COLUMN collection_account_type SET NOT NULL;

ALTER TABLE public.collection_accounts
    ALTER COLUMN account_type DROP NOT NULL,
    ALTER COLUMN country DROP NOT NULL,
    ALTER COLUMN account_name DROP NOT NULL,
    ALTER COLUMN account_number DROP NOT NULL,
    ALTER COLUMN bank_name DROP NOT NULL;


-- +goose Down
ALTER TABLE public.collection_accounts
    ALTER COLUMN account_type SET NOT NULL,
    ALTER COLUMN country SET NOT NULL,
    ALTER COLUMN account_name SET NOT NULL,
    ALTER COLUMN account_number SET NOT NULL,
    ALTER COLUMN bank_name SET NOT NULL;

ALTER TABLE public.collection_accounts
    DROP COLUMN IF EXISTS network,
    DROP COLUMN IF EXISTS wallet_address,
    DROP COLUMN IF EXISTS collection_account_type;
