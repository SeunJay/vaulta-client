-- +goose Up
-- +goose StatementBegin
ALTER table "gl_accounts" ADD column "provider" varchar(100) default 'vaulta';
-- +goose StatementEnd

-- +goose Down
-- +goose StatementBegin
ALTER table "gl_accounts" DROP column "provider";
-- +goose StatementEnd
