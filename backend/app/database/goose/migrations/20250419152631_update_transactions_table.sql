-- +goose Up
-- +goose StatementBegin
ALTER table "transactions" alter column "from_amount" type NUMERIC;
ALTER table "transactions" alter column "to_amount" type NUMERIC;
-- +goose StatementEnd

-- +goose Down
-- +goose StatementBegin
ALTER table "transactions" alter column "from_amount" type bigint;
ALTER table "transactions" alter column "to_amount" type bigint;
-- +goose StatementEnd
