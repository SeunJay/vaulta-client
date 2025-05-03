-- +goose Up
alter table external_wallets
    add description varchar(200) default null;

-- +goose Down
alter table external_wallets
    drop description;
