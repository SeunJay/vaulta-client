-- +goose Up
-- +goose StatementBegin
Alter TABLE "directors" RENAME COLUMN shares TO shares_held;
-- +goose StatementEnd

-- +goose Down
-- +goose StatementBegin
Alter TABLE "directors" RENAME COLUMN shares_held TO shares;
-- +goose StatementEnd
