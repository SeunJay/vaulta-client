-- SQL dump generated using DBML (dbml-lang.org)
-- Database: PostgreSQL
-- Generated at: 2024-01-31T18:36:22.037Z

CREATE TABLE "roles" (
  "id" bigserial PRIMARY KEY,
  "slug" varchar UNIQUE NOT NULL,
  "name" varchar NOT NULL,
  "created_at" timestamptz DEFAULT 'now()',
  "updated_at" timestamptz DEFAULT 'now()'
);

CREATE TABLE "permissions" (
  "id" bigserial PRIMARY KEY,
  "slug" varchar UNIQUE NOT NULL,
  "name" varchar NOT NULL,
  "created_at" timestamptz DEFAULT 'now()',
  "updated_at" timestamptz DEFAULT 'now()'
);

CREATE TABLE "roles_permissions" (
  "role_id" bigint NOT NULL,
  "permission_id" bigint NOT NULL,
  "created_at" timestamptz DEFAULT 'now()'
);

CREATE TABLE "users" (
  "id" bigserial PRIMARY KEY,
  "client_id" bigint NOT NULL,
  "first_name" varchar,
  "last_name" varchar,
  "middle_name" varchar,
  "type" varchar NOT NULL,
  "phone" varchar UNIQUE,
  "email" varchar UNIQUE NOT NULL,
  "email_verified" bool,
  "password_hash" varchar,
  "role_id" bigint,
  "status" varchar,
  "created_at" timestamptz DEFAULT 'now()',
  "updated_at" timestamptz DEFAULT 'now()',
  "deleted_at" timestamptz
);

CREATE TABLE "clients" (
  "id" bigserial PRIMARY KEY,
  "public_id" varchar NOT NULL,
  "name" varchar UNIQUE NOT NULL,
  "type" varchar NOT NULL,
  "business_name" varchar,
  "phone" varchar UNIQUE,
  "email" varchar UNIQUE,
  "business_address" varchar,
  "business_description" varchar,
  "business_website" varchar,
  "country_code" varchar,
  "tin" varchar,
  "kyc_level" integer NOT NULL DEFAULT 0,
  "rc_number" varchar UNIQUE,
  "number_of_employees" integer,
  "created_at" timestamptz DEFAULT 'now()',
  "updated_at" timestamptz DEFAULT 'now()',
  "deleted_at" timestamptz
);

CREATE TABLE "apikeys" (
  "id" bigserial PRIMARY KEY,
  "client_id" bigint NOT NULL,
  "hash" varchar NOT NULL,
  "salt" varchar NOT NULL,
  "status" varchar NOT NULL,
  "expires_at" timestamptz NOT NULL,
  "created_at" timestamptz DEFAULT 'now()',
  "updated_at" timestamptz DEFAULT 'now()',
  "deleted_at" timestamptz
);

CREATE TABLE "directors" (
  "id" bigserial PRIMARY KEY,
  "client_id" bigint NOT NULL,
  "last_name" varchar,
  "first_name" varchar,
  "position" varchar,
  "email" varchar,
  "email_verified" bool,
  "bvn" varchar,
  "status" varchar,
  "bvn_verified" bool,
  "nationality_code" varchar,
  "created_at" timestamptz DEFAULT 'now()',
  "updated_at" timestamptz DEFAULT 'now()',
  "deleted_at" timestamptz
);

CREATE TABLE "audit_log" (
  "id" bigserial PRIMARY KEY,
  "client_id" bigint NOT NULL,
  "actor_id" bigint,
  "actor_ref" varchar,
  "ip_address" varchar,
  "action" varchar,
  "data" jsonb,
  "created_at" timestamptz DEFAULT 'now()',
  "updated_at" timestamptz DEFAULT 'now()',
  "deleted_at" timestamptz
);

CREATE INDEX "idx_public_id" ON "clients" ("public_id");

ALTER TABLE "roles_permissions" ADD FOREIGN KEY ("role_id") REFERENCES "roles" ("id");

ALTER TABLE "roles_permissions" ADD FOREIGN KEY ("permission_id") REFERENCES "permissions" ("id");

ALTER TABLE "users" ADD FOREIGN KEY ("client_id") REFERENCES "clients" ("id");

ALTER TABLE "users" ADD FOREIGN KEY ("role_id") REFERENCES "roles" ("id");

ALTER TABLE "apikeys" ADD FOREIGN KEY ("client_id") REFERENCES "clients" ("id");

ALTER TABLE "directors" ADD FOREIGN KEY ("client_id") REFERENCES "clients" ("id");

ALTER TABLE "audit_log" ADD FOREIGN KEY ("client_id") REFERENCES "clients" ("id");
