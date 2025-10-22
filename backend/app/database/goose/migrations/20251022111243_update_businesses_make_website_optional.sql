-- +goose Up
-- +goose StatementBegin
alter table "businesses"
    alter column "website" drop not null;
-- +goose StatementEnd

