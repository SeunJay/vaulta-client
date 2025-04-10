-- +goose Up
alter table counterparties
    alter column commission_rep_id drop not null;

alter table counterparties
    alter column commission_id drop not null;

alter table counterparties
    rename column commission_id to bonus_commission_id;

-- +goose Down
alter table counterparties
    alter column commission_rep_id set not null;

alter table counterparties
    alter column commission_id set not null;

alter table counterparties
    rename column bonus_commission_id to commission_id;
