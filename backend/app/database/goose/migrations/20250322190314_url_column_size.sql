-- +goose Up
-- +goose StatementBegin
ALTER TABLE "directors" ALTER COLUMN "valid_id_card_url" TYPE varchar(256);
ALTER TABLE "directors" ALTER COLUMN "proof_of_address_url" TYPE varchar(256);
-- +goose StatementEnd

-- +goose Down
-- +goose StatementBegin
ALTER TABLE "directors" ALTER COLUMN "valid_id_card_url" TYPE varchar(100);
ALTER TABLE "directors" ALTER COLUMN "proof_of_address_url" TYPE varchar(100);
-- +goose StatementEnd
