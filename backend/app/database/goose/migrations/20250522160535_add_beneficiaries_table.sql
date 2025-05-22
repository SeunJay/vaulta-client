-- +goose Up
-- +goose StatementBegin
CREATE TABLE IF NOT EXISTS "beneficiaries"
(
	"id" uuid constraint beneficiaries_pk primary key DEFAULT uuid_generate_v4(),
	"business_id" uuid not null,
    "status" varchar(100) not null,
    "country" varchar(100) not null,
	"currency" varchar(100) not null,
	"account_name" varchar(256) not null,
	"account_number" varchar(100) not null,
	"bank_name" varchar(100) not null,
	"payment_method" varchar(100) default null,
    "bank_address" varchar(256) default null,
    "account_type" varchar(100) default null,
	"routing_number" varchar(100) default null,
    "swift_code" varchar(100) default null,
    "bank_code" varchar(100) default null,
    "sort_code" varchar(100) default null,
    "address" varchar(256) default null,
    "state" varchar(100) default null,
    "city" varchar(100) default null,
    "email" varchar(100) default null,
    "zip_code" varchar(100) default null,
	"created_at" timestamp default current_timestamp not null,
    "updated_at" timestamp default null
);

ALTER TABLE "beneficiaries" ADD FOREIGN KEY ("business_id") REFERENCES "businesses" ("id");
-- +goose StatementEnd

-- +goose Down
-- +goose StatementBegin
drop table "beneficiaries";
-- +goose StatementEnd


