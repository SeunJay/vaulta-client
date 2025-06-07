-- +goose Up
-- +goose StatementBegin
CREATE TABLE IF NOT EXISTS "beneficiary_providers"
(
	"id" uuid constraint beneficiary_providers_pk primary key DEFAULT uuid_generate_v4(),
	"business_id" uuid not null,
    "beneficiary_id" uuid not null,
    "provider" varchar(100) not null,
	"provider_id" varchar(100) not null,
	"provider_type" varchar(100) not null,
	"created_at" timestamp default current_timestamp not null,
    "updated_at" timestamp default null
);

ALTER TABLE "beneficiary_providers" ADD FOREIGN KEY ("business_id") REFERENCES "businesses" ("id");
ALTER TABLE "beneficiary_providers" ADD FOREIGN KEY ("beneficiary_id") REFERENCES "beneficiaries" ("id");
-- +goose StatementEnd

-- +goose Down
-- +goose StatementBegin
drop table "beneficiary_providers";
-- +goose StatementEnd

