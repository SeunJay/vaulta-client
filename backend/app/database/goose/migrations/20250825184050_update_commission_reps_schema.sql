-- +goose Up
alter table "commission_reps"
    alter column "is_global_rep" set default false,
    alter column "is_global_rep" drop not null;

-- +goose Down
update "commission_reps"
set "is_global_rep" = false
where "is_global_rep" is null;

alter table "commission_reps"
    alter column "is_global_rep" set not null,
    alter column "is_global_rep" drop default;
