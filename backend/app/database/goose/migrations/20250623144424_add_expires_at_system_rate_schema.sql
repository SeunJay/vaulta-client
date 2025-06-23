-- +goose Up
alter table system_rates
    add expires_at timestamp default null;

-- +goose Down
alter table system_rates
    drop expires_at;
