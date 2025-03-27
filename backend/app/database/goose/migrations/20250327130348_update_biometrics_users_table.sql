-- +goose Up
-- +goose StatementBegin
ALTER TABLE "biometrics_users" ADD COLUMN "date_of_birth" varchar(256) default null;
ALTER TABLE "biometrics_users" ADD COLUMN "document_number" varchar(256) default null;
ALTER TABLE "biometrics_users" ADD COLUMN "document_type" varchar(256) default null;
ALTER TABLE "biometrics_users" ADD COLUMN "emission_date" varchar(256) default null;
ALTER TABLE "biometrics_users" ADD COLUMN "expiration_date" varchar(256) default null;
ALTER TABLE "biometrics_users" ADD COLUMN "issue_country" varchar(256) default null;
ALTER TABLE "biometrics_users" ADD COLUMN "nationality" varchar(256) default null;
ALTER TABLE "biometrics_users" ADD COLUMN "personal_number" varchar(256) default null;
ALTER TABLE "biometrics_users" ADD COLUMN "sex" varchar(100) default null;
ALTER TABLE "biometrics_users" ADD COLUMN "selfie_photo_url" varchar(256) default null;
ALTER TABLE "biometrics_users" ADD COLUMN "verification_provider" varchar(256) default null;
ALTER TABLE "biometrics_users" ADD COLUMN "verification_id" varchar(256) default null;
-- +goose StatementEnd

-- +goose Down
-- +goose StatementBegin
ALTER TABLE "biometrics_users" DROP COLUMN "date_of_birth";
ALTER TABLE "biometrics_users" DROP COLUMN "document_number";
ALTER TABLE "biometrics_users" DROP COLUMN "document_type";
ALTER TABLE "biometrics_users" DROP COLUMN "emission_date";
ALTER TABLE "biometrics_users" DROP COLUMN "expiration_date";
ALTER TABLE "biometrics_users" DROP COLUMN "issue_country";
ALTER TABLE "biometrics_users" DROP COLUMN "nationality";
ALTER TABLE "biometrics_users" DROP COLUMN "personal_number";
ALTER TABLE "biometrics_users" DROP COLUMN "sex";
ALTER TABLE "biometrics_users" DROP COLUMN "selfie_photo_url";
ALTER TABLE "biometrics_users" DROP COLUMN "verification_provider";
ALTER TABLE "biometrics_users" DROP COLUMN "verification_id";
-- +goose StatementEnd
