-- +goose Up
alter table commission_reps
    rename column "group" to commission_rep_group;

alter table commission_reps
    add global_commission_id uuid default null;

-- +goose Down
alter table commission_reps
    rename column "commission_rep_group" to "group";

alter table commission_reps
    drop global_commission_id;
