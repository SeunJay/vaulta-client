-- +goose Up
-- +goose StatementBegin
ALTER table "users" ALTER column "first_name" drop not null;
ALTER table "users" ALTER column "last_name" drop not null;

ALTER TABLE "audit_logs" ADD FOREIGN KEY ("business_id") REFERENCES "businesses" ("id");
-- +goose StatementEnd

-- +goose Down
-- +goose StatementBegin
ALTER TABLE "users" ADD COLUMN "first_name" varchar(256) not null;
ALTER TABLE "users" ADD COLUMN "last_name" varchar(256) not null;
-- +goose StatementEnd
