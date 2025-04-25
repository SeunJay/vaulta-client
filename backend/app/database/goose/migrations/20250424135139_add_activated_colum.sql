-- +goose Up
-- +goose StatementBegin
ALTER TABLE "businesses" ADD COLUMN "activated_at"  timestamp  default null;
-- +goose StatementEnd

-- +goose Down
-- +goose StatementBegin
ALTER TABLE "businesses" DROP COLUMN "activated_at" ;
-- +goose StatementEnd
