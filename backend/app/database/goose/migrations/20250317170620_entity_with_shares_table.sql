-- +goose Up
-- +goose StatementBegin
create table entities_with_shares
(
	"id" uuid constraint entities_with_shares_pk primary key DEFAULT uuid_generate_v4(),
	"name" varchar(256) not null,
	"business_id" uuid not null,
	"incorporation_number" varchar(256) not null,
	"shares_held" numeric(5,5) not null,
	"country_of_incorporation" varchar(100) not null,
	"country_of_operation"  varchar(100) not null,
	"address" text not null,
	"status" varchar not null,
    "state"  varchar(100) not null,
    "postal_code"  varchar(100) not null,
    "incorporation_certificate_url" varchar(256) not null,
    "shareholding_details_url" varchar(256) not null,
    "pep" boolean not null,
    "pep_verified" boolean not null,
    "entity_decision_history" jsonb not null,
	"created_at" timestamp default current_timestamp not null,
	"updated_at" timestamp default null
);

Alter Table "directors" Drop column "state";
Alter Table "directors" ADD column "state" varchar(100) NOT Null;
-- +goose StatementEnd

-- +goose Down
-- +goose StatementBegin
drop table entities_with_shares;
-- +goose StatementEnd
