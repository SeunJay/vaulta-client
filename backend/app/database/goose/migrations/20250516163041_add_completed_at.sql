-- +goose Up
-- +goose StatementBegin
ALTER table "transactions" ADD column "completed_at" TIMESTAMP default null;
-- +goose StatementEnd

-- +goose Down
-- +goose StatementBegin
ALTER table "transactions" DROP column "completed_at";
-- +goose StatementEnd
