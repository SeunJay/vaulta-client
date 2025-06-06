-- +goose Up
alter table transactions
    add fee double precision default 0;

alter table transactions
    add fee_currency varchar default 'NGN';

alter table transactions
    add fee_breakdown jsonb default null;

alter table transactions
    add from_account_type varchar(50);

alter table transactions
    add from_account_name varchar;

alter table transactions
    add from_account_number varchar;

alter table transactions
    add from_bank_name varchar;

alter table transactions
    add from_bank_address varchar(255);


-- +goose Down
alter table transactions
    drop fee;

alter table transactions
    drop fee_currency;

alter table transactions
    drop fee_breakdown;

alter table transactions
    drop from_account_type;

alter table transactions
    drop from_account_name;

alter table transactions
    drop from_account_number;

alter table transactions
    drop from_bank_name;

alter table transactions
    drop from_bank_address;
