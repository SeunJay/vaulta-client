-- +goose Up
-- +goose StatementBegin
ALTER TABLE "transactions" ADD COLUMN "failure_reason"  varchar(256)  default null;
-- +goose StatementEnd

-- +goose Down
-- +goose StatementBegin
ALTER TABLE "transactions" DROP COLUMN "failure_reason" ;
-- +goose StatementEnd
