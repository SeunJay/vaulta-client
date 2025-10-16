-- +goose Up
-- +goose StatementBegin
ALTER table "beneficiaries" ADD column "momo_provider" varchar(256) default null;
ALTER table "beneficiaries" ADD column "mobile_money" varchar(256) default null;
-- +goose StatementEnd

-- +goose Down
-- +goose StatementBegin
ALTER table "beneficiaries" DROP column "momo_provider";
ALTER table "beneficiaries" DROP column "mobile_money";
-- +goose StatementEnd
