-- +goose Up
-- +goose StatementBegin
ALTER table "transactions" ADD column "from_address" varchar(256) default null;
ALTER table "transactions" ADD column "to_address" varchar(256) default null;
ALTER table "transactions" ADD column "txn_hash" varchar(256) default null;
-- +goose StatementEnd

-- +goose Down
-- +goose StatementBegin
ALTER table "transactions" DROP column "from_address";
ALTER table "transactions" DROP column "to_address";
ALTER table "transactions" DROP column "txn_hash";
-- +goose StatementEnd
