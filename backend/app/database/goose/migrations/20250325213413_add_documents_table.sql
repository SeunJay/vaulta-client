-- +goose Up
-- +goose StatementBegin
create table documents
(
	id uuid constraint documents_pk primary key DEFAULT uuid_generate_v4(),
	business_id uuid not null,
	document_type varchar(100) not null,
	url varchar(256) not null,
    document_decision_history jsonb not null,   
    pep boolean default null,
    pep_verified boolean default null,

	created_at timestamp default current_timestamp not null,
	updated_at timestamp default null
);

ALTER TABLE "documents" ADD FOREIGN KEY ("business_id") REFERENCES "businesses" ("id");
-- +goose StatementEnd

-- +goose Down
-- +goose StatementBegin
drop table documents;
-- +goose StatementEnd
