-- +goose Up
-- +goose StatementBegin
alter table "businesses"
    alter column "website" drop not null;

alter table "businesses"
    alter column "website" set default null;
-- +goose StatementEnd

-- +goose Down
-- +goose StatementBegin
alter table "businesses"
    alter column "website" drop default;
-- +goose StatementEnd
