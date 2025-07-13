-- +goose Up
-- +goose StatementBegin
CREATE TABLE IF NOT EXISTS "change_history"
(
	"id" uuid constraint change_history_pk primary key DEFAULT uuid_generate_v4(),
	"business_id" uuid not null,
    "object_ref" varchar(100) not null,
	"object_id" uuid not null,
    "comment" varchar(256) default null,
    "status" varchar(100) not null,
    "submitted_by" varchar(100) not null,
	"created_at" timestamp default current_timestamp not null
   
);

CREATE TABLE IF NOT EXISTS "provider_documents"
(
	"id" uuid constraint provider_documents_pk primary key DEFAULT uuid_generate_v4(),
	"business_id" uuid not null,
    "provider" varchar(100) not null,
	"provider_id" uuid not null,
    "document_type" varchar(256) not null,
    "description" varchar(256) not null,
    "status" varchar(100) not null,
	"created_at" timestamp default current_timestamp not null
   
);

ALTER TABLE "change_history" ADD FOREIGN KEY ("business_id") REFERENCES "businesses" ("id");
ALTER TABLE "provider_documents" ADD FOREIGN KEY ("business_id") REFERENCES "businesses" ("id");
-- +goose StatementEnd

-- +goose Down
-- +goose StatementBegin
DROP TABLE "change_history";
DROP TABLE "provider_documents";
-- +goose StatementEnd
