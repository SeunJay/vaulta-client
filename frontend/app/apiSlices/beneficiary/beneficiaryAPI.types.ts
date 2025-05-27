export interface BeneficiaryPayload {
    account_name: string;
    account_number: string;
    ach_account_type: "savings";
    address: string;
    bank_address: string;
    bank_code: string;
    bank_name: string;
    city: string;
    country: string;
    currency: string;
    email: string;
    payment_method: string;
    routing_number: string;
    sort_code: string;
    state: string;
    swift_code: string;
    zip_code: string;
}
