-- +goose Up
-- +goose StatementBegin
Alter TABLE "directors" RENAME COLUMN valid_id_url TO valid_id_card_url;
-- +goose StatementEnd

-- +goose Down
-- +goose StatementBegin
Alter TABLE "directors" RENAME COLUMN valid_id_card_url TO valid_id_url;
-- +goose StatementEnd
