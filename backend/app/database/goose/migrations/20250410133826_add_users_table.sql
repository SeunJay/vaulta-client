-- +goose Up
-- +goose StatementBegin
create table users
(
	id uuid constraint users_pk primary key DEFAULT uuid_generate_v4(),
	business_id uuid not null,
	first_name varchar(100) not null,
    last_name varchar(100) not null,
    "role" varchar(100) not null,
    email varchar(100) not null,
	phone varchar(100) default null,
	password_hash varchar(100) default null,
	pin_hash varchar(100) default null,
    password_changed boolean default false,
    status varchar not null,
    profile_picture text default null,
    date_of_birth timestamp default null,
	created_at timestamp default current_timestamp not null,
	updated_at timestamp default null
);

ALTER TABLE "users" ADD FOREIGN KEY ("business_id") REFERENCES "businesses" ("id");

ALTER TABLE "businesses" DROP COLUMN "phone";
-- +goose StatementEnd

-- +goose Down
-- +goose StatementBegin
drop table users;
ALTER TABLE "businesses" ADD COLUMN "phone" varchar(100) default null;
-- +goose StatementEnd
