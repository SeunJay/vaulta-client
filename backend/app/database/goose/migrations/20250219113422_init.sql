-- +goose Up
-- +goose StatementBegin
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

create table businesses
(
	id uuid constraint businesses_pk primary key DEFAULT uuid_generate_v4(),
	company_name varchar(256) not null,
	slug varchar(100) not null,
	website varchar(100) not null,
	phone varchar(100) default null,
	phone_number varchar(100) default null,
	business_type  varchar(100) not null,
	email varchar not null,
	status varchar not null,
	registration_level integer not null,
	created_at timestamp default current_timestamp not null,
	updated_at timestamp default null
);

create unique index businesses_email_uindex on businesses (email);

-- +goose StatementEnd

-- +goose Down
-- +goose StatementBegin
drop table businesses;
-- +goose StatementEnd
