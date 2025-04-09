-- +goose Up
alter table counterparties
    alter column commission_rep_id drop not null;

alter table counterparties
    alter column commission_id drop not null;

-- +goose Down
alter table counterparties
    alter column commission_rep_id set not null;

alter table counterparties
    alter column commission_id set not null;
