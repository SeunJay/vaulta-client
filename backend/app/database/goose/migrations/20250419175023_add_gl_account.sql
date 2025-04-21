-- +goose Up
-- +goose StatementBegin
Create TABLE IF NOT EXISTS gl_accounts(
    id uuid constraint gl_accounts_pk primary key DEFAULT uuid_generate_v4(),
    name varchar(100) not null,
    slug varchar(100) not null,
    status varchar(100) not null,
    balance_id uuid not null,
    creditable boolean not null,
    currency varchar(100) not null,
	created_at timestamp default current_timestamp not null,
	updated_at timestamp default null
);

ALTER TABLE "gl_accounts" ADD FOREIGN KEY ("balance_id") REFERENCES "balances" ("id");

ALTER TABLE "balances" DROP COLUMN "status";
-- +goose StatementEnd

-- +goose Down
-- +goose StatementBegin
DROP TABLE "gl_accounts";
ALTER TABLE "balances" ADD COLUMN "status" varchar(100);
-- +goose StatementEnd
