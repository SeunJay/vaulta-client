export interface CompanyInfoPayload {
    client_countries: string[];
    country_of_incorporation: string;
    incorporation_date: string;
    incorporation_number: string;
    is_regulated: boolean;
    previous_company_name?: string;
    registration_type: string;
    regulatory_body?: string;
    tax_number: string;
}

export interface TransactionProfilePayload {
    expected_annual_turnover: string;
    expected_monthly_turnover: string;
    expected_transaction_currencies: string[];
    number_of_monthly_transaction: string;
    purpose_of_account: string;
    source_of_fund: string;
}

export interface EntityAddressPayload {
    city: string;
    country_of_operation: string;
    full_business_address: string;
    operational_address: string;
    postal_code: string;
    same_as_office_address: boolean;
    state: string;
}

export interface ContactPersonInfoPayload {
    date_of_birth: string;
    email: string;
    first_name: string;
    gender: string;
    government_issued_id_number: string;
    government_issued_id_type: string;
    last_name: string;
    phone_number: string;
}

export interface BiometricsVerificationPayload {
    first_name: string;
    last_name: string;
    middle_name?: string;
    email: string;
    city: string;
}
