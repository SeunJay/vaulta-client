-- +goose Up
-- +goose StatementBegin
Alter TABLE "directors" RENAME COLUMN director_history TO director_decision_history;
-- +goose StatementEnd

-- +goose Down
-- +goose StatementBegin
Alter TABLE "directors" RENAME COLUMN director_decision_history TO director_history;
-- +goose StatementEnd
