-- +goose Up
-- +goose StatementBegin
alter table "documents"
    add "object" varchar default null;

alter table "documents"
    add "object_id" uuid default null;
-- +goose StatementEnd

-- +goose Down
-- +goose StatementBegin
alter table "documents"
    drop object;

alter table "documents"
    drop object_id;
-- +goose StatementEnd
