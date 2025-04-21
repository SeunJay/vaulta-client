-- +goose Up
-- +goose StatementBegin
ALTER TABLE "balance_histories" DROP COLUMN "status";
-- +goose StatementEnd

-- +goose Down
-- +goose StatementBegin
ALTER TABLE "balance_histories" ADD COLUMN "status" varchar(100);
-- +goose StatementEnd
