-- +goose Up
alter table collection_accounts
    rename column country_code_type to country_transfer_code_type;

alter table collection_accounts
    alter column country_transfer_code_type drop not null;

alter table collection_accounts
    rename column country_code to country_transfer_code;

alter table collection_accounts
    alter column country_transfer_code drop not null;


-- +goose Down
alter table collection_accounts
    rename column country_transfer_code_type to country_code_type;

alter table collection_accounts
    alter column country_code_type set not null;

alter table collection_accounts
    rename column country_transfer_code to country_code;

alter table collection_accounts
    alter column country_transfer_code set not null;

