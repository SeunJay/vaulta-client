-- +goose Up
-- +goose StatementBegin
ALTER TABLE "directors" ALTER column "full_name" drop not null;
ALTER TABLE "biometrics_users" ALTER column "name" drop not null;
-- +goose StatementEnd

-- +goose Down
-- +goose StatementBegin
ALTER TABLE "directors" ALTER column "full_name" set not null;
ALTER TABLE "biometrics_users" ALTER column "name" set not null;
-- +goose StatementEnd
