-- +goose Up
-- +goose StatementBegin
alter table transactions
    add if not exists fee double precision default 0;

alter table transactions
    add if not exists fee_currency varchar default 'NGN';

alter table transactions
    add if not exists fee_breakdown jsonb default null;

alter table transactions
    add if not exists from_account_type varchar(50) default null;

alter table transactions
    add if not exists from_account_name varchar default null;

alter table transactions
    add if not exists from_account_number varchar default null;

alter table transactions
    add if not exists from_bank_name varchar default null;

alter table transactions
    add if not exists from_bank_address varchar(255) default null;
-- +goose StatementEnd

-- +goose Down
-- +goose StatementBegin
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
-- +goose StatementEnd
