-- +goose Up
-- +goose StatementBegin
alter table collection_accounts
    add account_detail_id uuid default null;

alter table collection_accounts
    add counterparty_id uuid default null;

alter table collection_accounts
    add provider varchar default null;
-- +goose StatementEnd

-- +goose Down
-- +goose StatementBegin
alter table collection_accounts
    drop counterparty_id;

alter table collection_accounts
    drop account_detail_id;

alter table collection_accounts
    drop provider;
-- +goose StatementEnd
