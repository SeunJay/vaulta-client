-- +goose Up
-- +goose StatementBegin
CREATE TABLE IF NOT EXISTS "balances" (
    "id" uuid constraint balances_pk primary key DEFAULT uuid_generate_v4(),
    "available_balance" numeric NOT NULL,
    "change_amount" numeric NOT NULL,
    "locked_amount" numeric NOT NULL,
    "total" numeric NOT NULL,
    "pending" numeric NOT NULL,
    "frozen" numeric NOT NULL,
    "has_minor" boolean default 'true',
    "currency" varchar(50) NOT NULL,
    "status" varchar(100) NOT NULL,
    "mode" varchar(100) NOT NULL,
    "hash" varchar(255) NOT NULL,
    "hash_key" varchar(255) NOT NULL,
    "previous_hash" varchar(255) DEFAULT null,
    "sequence" bigint NOT NULL,
    "transaction_id" uuid DEFAULT NULL,
    "txn_time" timestamp default null,
    "created_at" timestamp default current_timestamp not null,
    "updated_at" timestamp default null
);

CREATE TABLE IF NOT EXISTS  "balance_histories" (
    "id" uuid constraint balance_history_pk primary key DEFAULT uuid_generate_v4(),
    "balance_id" uuid NOT NULL,
    "change_amount" numeric NOT NULL,
    "locked_amount" numeric NOT NULL,
    "available_balance" numeric NOT NULL,
    "total" numeric NOT NULL,
    "pending" numeric NOT NULL,
    "has_minor" boolean default 'true',
    "frozen" numeric NOT NULL,
    "currency" varchar(50) NOT NULL,
    "status" varchar(100) NOT NULL,
    "mode" varchar(100) NOT NULL,
    "hash" varchar(255) NOT NULL,
    "hash_key" varchar(255) NOT NULL,
    "previous_hash" varchar(255) DEFAULT null,
    "sequence" bigint NOT NULL,
    "transaction_id" uuid DEFAULT NULL,
    "operation" varchar(100) NOT NULL,
    "txn_time" timestamp default null,
    "created_at" timestamp default current_timestamp not null,
    "updated_at" timestamp default null
);

CREATE TABLE IF NOT EXISTS  "liens" (
    "id" uuid constraint liens_pk primary key DEFAULT uuid_generate_v4(),
    "balance_id" uuid NOT NULL,
    "transaction_id" uuid NOT NULL,
    "lien_amount" numeric NOT NULL,
    "currency" varchar(50) NOT NULL,
    "status" varchar(100) NOT NULL,
    "created_at" timestamp DEFAULT current_timestamp not null,
    "updated_at" timestamp default null
);

ALTER TABLE "balances" ADD FOREIGN KEY ("transaction_id") REFERENCES "transactions" ("id");

ALTER TABLE "balance_histories" ADD FOREIGN KEY ("transaction_id") REFERENCES "transactions" ("id");
ALTER TABLE "balance_histories" ADD FOREIGN KEY ("balance_id") REFERENCES "balances" ("id");

ALTER TABLE "liens" ADD FOREIGN KEY ("balance_id") REFERENCES "balances" ("id");
ALTER TABLE "liens" ADD FOREIGN KEY ("transaction_id") REFERENCES "transactions" ("id");
-- +goose StatementEnd

-- +goose Down
-- +goose StatementBegin
Drop Table IF EXISTS balances;
Drop Table IF EXISTS balance_histories;
Drop Table IF EXISTS liens;
-- +goose StatementEnd
