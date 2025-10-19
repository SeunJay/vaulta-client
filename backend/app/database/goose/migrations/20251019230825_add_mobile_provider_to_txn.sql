-- +goose Up
-- +goose StatementBegin
ALTER table "transactions" ADD column "momo_provider" varchar(256) default null;
ALTER table "transactions" ADD column "mobile_number" varchar(256) default null;
-- +goose StatementEnd

-- +goose Down
-- +goose StatementBegin
ALTER table "transactions" DROP column "momo_provider";
ALTER table "transactions" DROP column "mobile_number";
-- +goose StatementEnd
