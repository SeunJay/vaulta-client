-- +goose Up
-- +goose StatementBegin
Alter Table "businesses" ADD column kyb jsonb DEFAULT Null;

Alter Table "businesses" ADD column previous_company_name varchar(256) DEFAULT Null;
Alter Table "businesses" ADD column registration_type varchar(256) DEFAULT Null;
Alter Table "businesses" ADD column regulatory_body varchar(256) DEFAULT Null;
Alter Table "businesses" ADD column incorporation_number varchar(256) DEFAULT Null;
Alter Table "businesses" ADD column incorporation_date timestamp DEFAULT Null;
Alter Table "businesses" ADD column client_countries varchar[] DEFAULT Null;
Alter Table "businesses" ADD column country_of_incorporation varchar(100) DEFAULT Null;
Alter Table "businesses" ADD column tax_number varchar(256) DEFAULT Null;

Alter Table "businesses" ADD column purpose_of_account varchar(256) DEFAULT Null;
Alter Table "businesses" ADD column expected_transaction_currencies varchar[] DEFAULT Null;
Alter Table "businesses" ADD column expected_montly_turnover bigint DEFAULT Null;
Alter Table "businesses" ADD column expected_annual_turnover bigint DEFAULT Null;
Alter Table "businesses" ADD column number_of_monthly_transactions bigint DEFAULT Null;
Alter Table "businesses" ADD column source_of_funds varchar(256) DEFAULT Null;

Alter Table "businesses" ADD column country_of_operation varchar(256) DEFAULT Null;
Alter Table "businesses" ADD column full_business_address varchar(256) DEFAULT Null;
Alter Table "businesses" ADD column state varchar(100) DEFAULT Null;
Alter Table "businesses" ADD column city varchar(256) DEFAULT Null;
Alter Table "businesses" ADD column postal_code varchar(100) DEFAULT Null;
Alter Table "businesses" ADD column operational_address varchar(256) DEFAULT Null;

Alter Table "businesses" ADD column contact_person_first_name varchar(256) DEFAULT Null;
Alter Table "businesses" ADD column contact_person_last_name varchar(256) DEFAULT Null;
Alter Table "businesses" ADD column contact_person_email varchar(100) DEFAULT Null;
Alter Table "businesses" ADD column contact_person_phone_number varchar(256) DEFAULT Null;
Alter Table "businesses" ADD column contact_person_gender varchar(100) DEFAULT Null;
Alter Table "businesses" ADD column contact_person_date_of_birth timestamp DEFAULT Null;
Alter Table "businesses" ADD column contact_person_government_issued_id_type varchar(100) DEFAULT Null;
Alter Table "businesses" ADD column contact_person_government_issued_id_number varchar(100) DEFAULT Null;
-- +goose StatementEnd

-- +goose Down
-- +goose StatementBegin
Alter Table "businesses" Drop column kyb;

Alter Table "businesses" Drop column previous_company_name;
Alter Table "businesses" Drop column registration_type;
Alter Table "businesses" Drop column regulatory_body;
Alter Table "businesses" Drop column incorporation_number;
Alter Table "businesses" Drop column incorporation_date;
Alter Table "businesses" Drop column country_of_incorporation;
Alter Table "businesses" Drop column tax_number;
Alter Table "businesses" Drop column purpose_of_account;
Alter Table "businesses" Drop column expected_transaction_currencies;
Alter Table "businesses" Drop column expected_montly_turnover;
Alter Table "businesses" Drop column expected_annual_turnover;
Alter Table "businesses" Drop column number_of_monthly_transactions;
Alter Table "businesses" Drop column source_of_funds;
Alter Table "businesses" Drop column country_of_operation;
Alter Table "businesses" Drop column full_business_address;
Alter Table "businesses" Drop column state;

Alter Table "businesses" Drop column city;
Alter Table "businesses" Drop column postal_code;
Alter Table "businesses" Drop column operational_address;
Alter Table "businesses" Drop column contact_person_first_name;
Alter Table "businesses" Drop column contact_person_last_name;
Alter Table "businesses" Drop column contact_person_email;
Alter Table "businesses" Drop column contact_person_phone_number;
Alter Table "businesses" Drop column contact_person_gender;
Alter Table "businesses" Drop column contact_person_date_of_birth;
Alter Table "businesses" Drop column contact_person_government_issued_id_type;
Alter Table "businesses" Drop column contact_person_government_issued_id_number;
-- +goose StatementEnd
