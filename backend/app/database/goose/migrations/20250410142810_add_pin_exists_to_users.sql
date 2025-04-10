-- +goose Up
-- +goose StatementBegin
ALTER TABLE "users" ADD COLUMN "pin_exists" boolean default false;
-- +goose StatementEnd

-- +goose Down
-- +goose StatementBegin
ALTER TABLE "users" DROP COLUMN "pin_exists";
-- +goose StatementEnd
