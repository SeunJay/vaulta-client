-- +goose Up
-- +goose StatementBegin
ALTER TABLE "directors" ALTER COLUMN "shares_held" TYPE NUMERIC(7,4);
ALTER TABLE "entities_with_shares" ALTER COLUMN "shares_held" TYPE NUMERIC(7,4);
-- +goose StatementEnd

-- +goose Down
-- +goose StatementBegin
ALTER TABLE "directors" ALTER COLUMN "shares_held" TYPE NUMERIC(5,5);
ALTER TABLE "entities_with_shares" ALTER COLUMN "shares_held"TYPE NUMERIC(5,5);
-- +goose StatementEnd
