-- +goose Up
-- +goose StatementBegin
ALTER table "entities_with_shares" ADD column "incorporation_number_verification_status" varchar(100) default null;

-- +goose StatementEnd

-- +goose Down
-- +goose StatementBegin
ALTER table "entities_with_shares" DROP column "incorporation_number_verification_status"
-- +goose StatementEnd
