-- +goose Up
alter table counterparties
    rename column short_name to slug;

-- +goose Down
alter table counterparties
    rename column slug to short_name;
