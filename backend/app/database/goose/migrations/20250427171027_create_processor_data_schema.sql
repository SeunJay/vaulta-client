-- +goose Up
create table processor_data
(
    id            uuid
        constraint processor_data_pk primary key default uuid_generate_v4(),
    object        varchar   not null,
    object_ref    varchar   not null,
    processor     varchar   not null,
    processor_ref varchar   not null,
    created_at    timestamp not null             default now()
);

-- +goose Down
drop table processor_data;
