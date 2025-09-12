-- +goose Up
-- +goose StatementBegin
alter table collection_accounts
    add counterparty_id uuid default null;

alter table collection_accounts
    add provider varchar default 'vaulta';
-- +goose StatementEnd

-- +goose Down
-- +goose StatementBegin
alter table collection_accounts
    drop counterparty_id;

alter table collection_accounts
    drop provider;
-- +goose StatementEnd
