-- +goose Up
-- +goose StatementBegin
ALTER TABLE "balances" DROP FOREIGN KEY balances_transaction_id_fkey;
ALTER TABLE "balances" DROP FOREIGN KEY balance_histories_transaction_id_fkey;
-- +goose StatementEnd

-- +goose Down
-- +goose StatementBegin
SELECT 'down SQL query';
-- +goose StatementEnd
