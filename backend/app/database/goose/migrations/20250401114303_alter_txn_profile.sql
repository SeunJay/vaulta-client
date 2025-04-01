-- +goose Up
-- +goose StatementBegin
ALTER TABLE "businesses" DROP COLUMN "expected_monthly_turnover";
ALTER TABLE "businesses" DROP COLUMN "expected_annual_turnover";
ALTER TABLE "businesses" DROP COLUMN "number_of_monthly_transactions";

ALTER TABLE "businesses" ADD COLUMN "expected_monthly_turnover" varchar(100) default '0-$49k';
ALTER TABLE "businesses" ADD COLUMN "expected_annual_turnover" varchar(100) default '0-$49k';
ALTER TABLE "businesses" ADD COLUMN "number_of_monthly_transactions" varchar(100) default 'less than 10';
-- +goose StatementEnd

-- +goose Down
-- +goose StatementBegin
ALTER TABLE "businesses" ADD COLUMN "expected_monthly_turnover" bigint default null;
ALTER TABLE "businesses" ADD COLUMN "expected_annual_turnover" bigint default null;
ALTER TABLE "businesses" ADD COLUMN "number_of_monthly_transactions" bigint default null;
-- +goose StatementEnd
