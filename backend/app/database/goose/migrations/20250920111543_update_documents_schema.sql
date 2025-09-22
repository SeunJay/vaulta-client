-- +goose Up
-- +goose StatementBegin
alter table "documents"
    add "object" varchar default null;

alter table "documents"
    add "object_ref" uuid default null;
-- +goose StatementEnd

-- +goose Down
-- +goose StatementBegin
alter table "documents"
    drop object;

alter table "documents"
    drop object_ref;
-- +goose StatementEnd
