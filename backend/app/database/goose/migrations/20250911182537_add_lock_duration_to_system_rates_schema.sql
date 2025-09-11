-- +goose Up
alter table "system_rates"
    add "lock_duration" varchar default null;
alter table "system_rates"
    drop column "expires_at";


-- +goose Down
alter table "system_rates"
    drop lock_duration;
alter table "system_rates"
    add column "expires_at" timestamp default null;
