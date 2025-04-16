-- +goose Up
-- +goose StatementBegin
alter table transactions
    add to_account_type varchar(50);
alter table transactions
    add current_stage integer default 0;
-- +goose StatementEnd


-- +goose Down
-- +goose StatementBegin
alter table transactions
    drop to_account_type;
alter table transactions
    drop current_stage;
-- +goose StatementEnd
