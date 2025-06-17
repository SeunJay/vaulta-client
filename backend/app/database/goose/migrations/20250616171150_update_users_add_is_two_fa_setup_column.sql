-- +goose Up
alter table users
    add is_two_fa_setup bool default null;

-- +goose Down
alter table users
    drop is_two_fa_setup;
