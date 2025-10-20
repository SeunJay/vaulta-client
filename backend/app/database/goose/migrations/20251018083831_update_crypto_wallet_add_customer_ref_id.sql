-- +goose Up
-- +goose StatementBegin
alter table "crypto_wallets"
    add "customer_ref_id" varchar default null;
-- +goose StatementEnd

-- +goose Down
-- +goose StatementBegin
alter table "business-db".public."crypto_wallets"
    drop "customer_ref_id";
-- +goose StatementEnd
