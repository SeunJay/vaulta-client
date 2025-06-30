-- +goose Up
-- +goose StatementBegin
ALTER table "entities_with_shares" ADD column "incorporation_date" timestamp default current_timestamp not null;

-- +goose StatementEnd

-- +goose Down
-- +goose StatementBegin
ALTER table "entities_with_shares" DROP column "incorporation_date"
-- +goose StatementEnd
