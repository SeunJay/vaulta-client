-- +goose Up
alter table users
    add two_fa_setup_at timestamp default null;

alter table users
    add two_fa_key varchar default null;

alter table users
    add two_fa_recovery_codes varchar[] default null;

-- +goose Down
alter table users
    drop two_fa_setup_at;

alter table users
    drop two_fa_key;

alter table users
    drop two_fa_recovery_codes;
