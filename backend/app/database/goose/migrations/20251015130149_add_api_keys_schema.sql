-- +goose Up
-- +goose StatementBegin
CREATE TABLE IF NOT EXISTS "api_keys"
(
	"id" uuid constraint api_keys_pk primary key DEFAULT uuid_generate_v4(),
	"public_id" varchar not null,
	"business_id" varchar not null,
    "salt" varchar not null,
    "hash" text not null,
    "status" varchar not null,
	"created_at" timestamp default current_timestamp not null,
    "updated_at" timestamp default null
);
-- +goose StatementEnd

-- +goose Down
-- +goose StatementBegin
drop table "api_keys";
-- +goose StatementEnd

