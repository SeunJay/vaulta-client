-- +goose Up
alter table transactions
    add source_provider varchar default null;

alter table transactions
    add destination_provider varchar default null;

-- +goose Down
alter table transactions
    drop source_provider;

alter table transactions
    drop destination_provider;
