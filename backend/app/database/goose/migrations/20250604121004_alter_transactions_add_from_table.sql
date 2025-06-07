-- +goose Up
-- +goose StatementBegin
ALTER table "transactions" ADD column "from_account_type" varchar(100) default null;
ALTER table "transactions" ADD column "from_account_name" varchar(100) default null;
ALTER table "transactions" ADD column "from_account_number" varchar(100) default null;
ALTER table "transactions" ADD column "from_bank_name" varchar(100) default null;
ALTER table "transactions" ADD column "from_bank_address" varchar(100) default null;
-- +goose StatementEnd

-- +goose Down
-- +goose StatementBegin
ALTER table "transactions" DROP column "from_account_type";
ALTER table "transactions" DROP column "from_account_name";
ALTER table "transactions" DROP column "from_account_number";
ALTER table "transactions" DROP column "from_bank_name";
ALTER table "transactions" DROP column "from_bank_address" 

-- +goose StatementEnd

/*
FromAccountType           *string                      `json:"from_account_type,omitempty"`
	FromAccountName           *string                      `json:"from_account_name,omitempty"`
	FromAccountNumber         *string                      `json:"from_account_number,omitempty"`
	FromBankName              *string                      `json:"from_bank_name,omitempty"`
	FromBankAddress           *string                      `json:"from_bank_address,omitempty"`
*/
