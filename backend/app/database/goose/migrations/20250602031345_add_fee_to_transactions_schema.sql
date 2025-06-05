-- +goose Up
alter table transactions
    add fee double precision default 0;

alter table transactions
    add fee_currency double precision default 'NGN';


-- +goose Down
alter table transactions
    drop fee;

alter table transactions
    drop fee_currency;
