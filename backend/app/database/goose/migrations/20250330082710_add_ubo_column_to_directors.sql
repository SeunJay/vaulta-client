-- +goose Up
-- +goose StatementBegin
ALTER TABLE "documents" DROP COLUMN "pep";
ALTER TABLE "documents" DROP COLUMN "pep_verified";

ALTER TABLE "directors" ADD COLUMN "is_ubo" boolean default null;

-- +goose StatementEnd

-- +goose Down
-- +goose StatementBegin
ALTER TABLE "documents" ADD COLUMN "pep" boolean default null;
ALTER TABLE "documents" ADD COLUMN "pep_verified" boolean default null;

ALTER TABLE "directors" DROP COLUMN "is_ubo";

-- +goose StatementEnd
