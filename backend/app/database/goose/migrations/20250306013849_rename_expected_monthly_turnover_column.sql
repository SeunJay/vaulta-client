-- +goose Up
-- +goose StatementBegin
Alter TABLE "businesses" RENAME COLUMN expected_montly_turnover TO expected_monthly_turnover;
-- +goose StatementEnd

-- +goose Down
-- +goose StatementBegin
Alter TABLE "businesses" RENAME COLUMN expected_monthly_turnover TO expected_montly_turnover;
-- +goose StatementEnd
