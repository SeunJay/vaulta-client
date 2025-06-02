-- +goose Up
alter table transactions
    add fee double precision default null;

alter table transactions
    add is_fee_processed bool default null;

-- +goose Down
alter table transactions
    drop fee;

alter table transactions
    drop is_fee_processed;
