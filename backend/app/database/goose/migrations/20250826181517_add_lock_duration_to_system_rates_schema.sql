-- +goose Up
alter table "system_rates"
    add "lock_duration" varchar default null;


-- +goose Down
alter table "system_rates"
    drop lock_duration;
