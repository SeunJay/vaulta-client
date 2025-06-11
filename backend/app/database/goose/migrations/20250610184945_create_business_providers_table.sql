-- +goose Up
-- +goose StatementBegin
CREATE TABLE IF NOT EXISTS "business_providers"
(
	"id" uuid constraint business_providers_pk primary key DEFAULT uuid_generate_v4(),
	"business_id" uuid not null,
    "provider" varchar(100) not null,
	"provider_id" uuid not null,
	"kyb_status" varchar(100) not null,
    "comment" varchar(256) default null,
	"created_at" timestamp default current_timestamp not null,
    "updated_at" timestamp default null
);

ALTER TABLE "business_providers" ADD FOREIGN KEY ("business_id") REFERENCES "businesses" ("id");

ALTER TABLE "approvals" ADD column if not exists "business_id" uuid not null;
ALTER TABLE "approvals" ADD FOREIGN KEY ("business_id") REFERENCES "businesses" ("id");
-- +goose StatementEnd

-- +goose Down
-- +goose StatementBegin
DROP TABLE "business_providers";

ALTER table "approvals" DROP column "business_id"
-- +goose StatementEnd
