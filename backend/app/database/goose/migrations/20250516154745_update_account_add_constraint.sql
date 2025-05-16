-- +goose Up
alter table accounts
    add constraint accounts_balances_id_fk
        foreign key (balance_id) references balances;

alter table accounts
    add constraint accounts_account_details_id_fk
        foreign key (default_account_details_id) references account_details;

-- +goose Down
alter table accounts
    drop constraint accounts_balances_id_fk;
alter table accounts
    drop constraint accounts_account_details_id_fk;
