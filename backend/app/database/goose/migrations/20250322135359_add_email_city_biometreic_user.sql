-- +goose Up
-- +goose StatementBegin
Alter Table "directors" ADD column IF NOT EXISTS email varchar(256) NOT Null;
Alter Table "directors" ADD column city varchar(256) NOT Null;

create table IF NOT EXISTS biometrics_users 
(
	"id" uuid constraint biometric_users_pk primary key DEFAULT uuid_generate_v4(),
	"name" varchar(256) not null,
	"business_id" uuid not null,
    "city"  varchar(100) not null,
    "email"  varchar(100) not null,
    "status" varchar not null,
	"created_at" timestamp default current_timestamp not null,
	"updated_at" timestamp default null
);

ALTER TABLE "biometrics_users" ADD FOREIGN KEY ("business_id") REFERENCES "businesses" ("id");
-- +goose StatementEnd

-- +goose Down
-- +goose StatementBegin
Alter Table "directors" Drop column email;
Alter Table "directors" Drop column city;

drop table biometrics_users;
-- +goose StatementEnd
