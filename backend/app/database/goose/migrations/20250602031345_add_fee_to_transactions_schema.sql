-- +goose Up
alter table transactions
    add fee double precision default null;

-- +goose Down
alter table transactions
    drop fee;
