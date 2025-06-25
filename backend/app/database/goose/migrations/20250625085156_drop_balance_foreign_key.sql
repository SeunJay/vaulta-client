-- +goose Up
-- +goose StatementBegin
ALTER TABLE "balances" DROP CONSTRAINT balances_transaction_id_fkey;
ALTER TABLE "balance_histories" DROP CONSTRAINT balance_histories_transaction_id_fkey;
-- +goose StatementEnd

-- +goose Down
-- +goose StatementBegin
SELECT 'down SQL query';
-- +goose StatementEnd
