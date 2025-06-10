-- +goose Up
-- +goose StatementBegin
alter table transactions
    add payment_method varchar default null;
alter table transactions
    add routing_number varchar default null;
alter table transactions
    add swift_code varchar default null;
alter table transactions
    add bank_code varchar default null;
alter table transactions
    add sort_code varchar default null;
-- +goose StatementEnd

-- +goose Down
-- +goose StatementBegin
alter table transactions
    drop payment_method;
alter table transactions
    drop routing_number;
alter table transactions
    drop swift_code;
alter table transactions
    drop bank_code;
alter table transactions
    drop sort_code;
-- +goose StatementEnd
