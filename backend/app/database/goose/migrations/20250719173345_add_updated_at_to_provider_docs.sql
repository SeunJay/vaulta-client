-- +goose Up
-- +goose StatementBegin
ALTER table "provider_documents" ADD column "updated_at" timestamp default null;

-- +goose StatementEnd

-- +goose Down
-- +goose StatementBegin
ALTER table "provider_documents" DROP column "updated_at"
-- +goose StatementEnd
