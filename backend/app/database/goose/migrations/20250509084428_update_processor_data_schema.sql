-- +goose Up
-- +goose StatementBegin
alter table processor_data
    alter column object_ref type uuid using object_ref::uuid;
-- +goose StatementEnd

-- +goose Down
-- +goose StatementBegin
alter table processor_data
    alter column object_ref type varchar using object_ref::varchar;
-- +goose StatementEnd
