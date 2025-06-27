-- +goose Up
alter table biometrics_users
    add first_name varchar default null;

alter table biometrics_users
    add last_name varchar default null;

alter table biometrics_users
    add middle_name varchar default null;

alter table directors
    add first_name varchar default null;

alter table directors
    add last_name varchar default null;

alter table directors
    add middle_name varchar default null;

-- +goose Down
alter table biometrics_users
    drop first_name;

alter table biometrics_users
    drop last_name;

alter table biometrics_users
    drop middle_name;

alter table directors
    drop first_name;

alter table directors
    drop last_name;

alter table directors
    drop middle_name;
