-- +goose Up
-- +goose StatementBegin
ALTER table "directors" ADD column "bvn_verification_status" varchar(100) default null;
-- +goose StatementEnd

-- +goose Down
-- +goose StatementBegin
ALTER table "directors" DROP column "bvn_verification_status";
-- +goose StatementEnd
