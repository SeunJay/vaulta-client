-- +goose Up
alter table commissions
    add slug varchar(100) unique;

-- +goose Down
alter table commissions
    drop column slug;
