-- +goose Up
-- +goose StatementBegin
ALTER table "businesses" ADD column "description" text default 'a privately owned business';
-- +goose StatementEnd

-- +goose Down
-- +goose StatementBegin
ALTER table "businesses" DROP column "description";
-- +goose StatementEnd
