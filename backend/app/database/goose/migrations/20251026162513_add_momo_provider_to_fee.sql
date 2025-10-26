-- +goose Up
-- +goose StatementBegin
ALTER table "fees" ADD column "momo_provider" varchar(256) default null;
ALTER table "fees" ADD column "country" varchar(256) default null;
ALTER table "fees" ADD column "payment_method" varchar(256) default null;
-- +goose StatementEnd

-- +goose Down
-- +goose StatementBegin
ALTER table "fees" DROP column "momo_provider";
ALTER table "fees" DROP column "country";
ALTER table "fees" DROP column "payment_method";
-- +goose StatementEnd
