-- +goose Up
-- +goose StatementBegin
create table audit_logs
(
	id uuid constraint audit_logs_pk primary key DEFAULT uuid_generate_v4(),
	business_id uuid not null,
    actor_id uuid not null,
    actor_role varchar(100) not null,
	action varchar(100) not null,
	object_ref varchar(100) not null,
	object_id uuid not null,
	ip_address varchar(100) not null,
	os varchar default null,
    device varchar not null,
    log_data jsonb not null,
	location varchar default null,
	created_at timestamp default current_timestamp not null
);
-- +goose StatementEnd

-- +goose Down
-- +goose StatementBegin
DROP TABLE audit_logs;
-- +goose StatementEnd
