-- +goose Up
-- +goose StatementBegin
alter table transactions
    add to_account_type varchar(50);
-- +goose StatementEnd

-- +goose Down
-- +goose StatementBegin
alter table transactions
    drop to_account_type;
-- +goose StatementEnd
