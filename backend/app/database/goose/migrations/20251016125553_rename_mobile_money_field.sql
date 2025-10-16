-- +goose Up
-- +goose StatementBegin
Alter TABLE "beneficiaries" RENAME COLUMN "mobile_money" TO "mobile_number";
-- +goose StatementEnd

-- +goose Down
-- +goose StatementBegin
Alter TABLE "beneficiaries" RENAME COLUMN "mobile_number" TO "mobile_money";
-- +goose StatementEnd
