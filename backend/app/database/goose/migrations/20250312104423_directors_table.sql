-- +goose Up
-- +goose StatementBegin
create table directors
(
	id uuid constraint directors_pk primary key DEFAULT uuid_generate_v4(),
	business_id uuid not null,
	title varchar(50) not null,
	full_name varchar(100) not null,
	phone_number varchar(100) default null,
	gender  varchar(100) not null,
	date_of_birth timestamp not null,
	status varchar not null,
    valid_id_type  varchar(100) not null,
    valid_id_number  varchar(100) not null,
    country_of_residence  varchar(100) not null,
    citizenship  varchar(100) not null,
    shares numeric(5,5) not null,
    bvn varchar(100) default null,
    bvn_verified boolean default null,
    address  varchar(100) not null,
    state  varchar(100) not null,
    postal_code  varchar(100) not null,
    valid_id_url  varchar(100) not null,
    proof_of_address_url  varchar(100) not null,
    director_history jsonb not null,
    pep boolean default null,
    pep_verified boolean default null,

	created_at timestamp default current_timestamp not null,
	updated_at timestamp default null
);

ALTER TABLE "directors" ADD FOREIGN KEY ("business_id") REFERENCES "businesses" ("id");
-- +goose StatementEnd

-- +goose Down
-- +goose StatementBegin
drop table directors;
-- +goose StatementEnd
