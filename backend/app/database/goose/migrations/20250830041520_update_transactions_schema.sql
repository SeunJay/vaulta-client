-- +goose Up
-- +goose StatementBegin
alter table "transactions"
    add column "address" varchar,
    add column "state" varchar,
    add column "city" varchar,
    add column "email" varchar,
    add column "zip_code" varchar;
-- +goose StatementEnd

-- +goose Down
-- +goose StatementBegin
alter table "transactions"
    drop column if exists address,
    drop column if exists state,
    drop column if exists city,
    drop column if exists email,
    drop column if exists zip_code;
-- +goose StatementEnd