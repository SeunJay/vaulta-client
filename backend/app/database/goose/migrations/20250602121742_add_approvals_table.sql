-- +goose Up
-- +goose StatementBegin
CREATE TABLE IF NOT EXISTS "approvals"
(
	"id" uuid constraint approvals_pk primary key DEFAULT uuid_generate_v4(),
	"type" varchar(100) not null,
    "object_ref" varchar(100) not null,
	"object_id" uuid not null,
	"status" varchar(100) not null,
    "requested_by" varchar(256) not null,
    "approved_by" varchar(256) default null,
    "declined_by" varchar(256) default null,
    "approved_at" timestamp default null,
    "declined_at" timestamp default null,
	"created_at" timestamp default current_timestamp not null,
    "updated_at" timestamp default null
);
-- +goose StatementEnd

-- +goose Down
-- +goose StatementBegin
DROP TABLE "approvals";
-- +goose StatementEnd

