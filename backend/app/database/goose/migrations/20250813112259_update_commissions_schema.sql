-- +goose Up
alter table commissions
    add is_global bool default null;

-- +goose Down
alter table commissions
    drop is_global;
