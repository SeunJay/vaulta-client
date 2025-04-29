import { BaseAPIResponse } from "@/types";

export interface KybHistory {
    decision: string;
    reason?: string;
    submitted_by: string;
    submitted_at: string;
}

export interface BusinessInformation {
    company_information: {
        status: string;
        history: KybHistory[];
    };
    transaction_profile: {
        status: string;
        history: KybHistory[];
    };
    entity_address: {
        status: string;
        history: KybHistory[];
    };
    contact_person_information: {
        status: string;
        history: KybHistory[];
    };
    signed_off: boolean;
}

export interface DirectorsInformation {
    is_ultimate_beneficiary_owner: boolean;
    directors_info: {
        status: string;
        history: KybHistory[];
    };
    entities_with_shares: {
        status: string;
        history: KybHistory[];
    };
    biometric_verification: {
        status: string;
        history: KybHistory[];
    };
    signed_off: boolean;
}

export interface DocumentsUpload {
    certificate_of_incorporation: boolean;
    regulatory_license_of_operation: boolean;
    certificate_copy_of_memorandum: boolean;
    proof_of_business_address: boolean;
    shareholding_structure: boolean;
    financial_statement: boolean;
    source_of_funds: boolean;
    tax_identification_number: boolean;
    anti_money_laundering: boolean;
    wolfsberg_questionnaire: boolean;
    attestation: boolean;
    UploadHistory: {
        status: string;
        history: KybHistory[];
    };
    signed_off: boolean;
}

export interface Business {
    id: string;
    company_name: string;
    previous_company_name: string;
    incorporation_number: string;
    incorporation_date: string;
    registration_type: string;
    tax_number: string;
    regulatory_body: string;
    slug: string;
    website: string;
    phone_number: string;
    business_type: string;
    country_of_incorporation: string;
    client_countries: string[];
    expected_transaction_currencies: string[];
    email: string;
    status: string;
    purpose_of_account: string;
    registration_level: number;
    expected_monthly_turnover: string;
    expected_annual_turnover: string;
    "expected_annual _turnover": string;
    number_of_monthly_transaction: string;
    source_of_fund: string;
    state: string;
    full_business_address: string;
    city: string;
    postal_code: string;
    operational_address: string;
    contact_person_first_name: string;
    contact_person_last_name: string;
    contact_person_email: string;
    contact_person_phone_number: string;
    contact_person_gender: string;
    contact_person_date_of_birth: string;
    contact_person_government_issued_id_type: string;
    contact_person_government_issued_id_number: string;
    kyb: {
        business_information: BusinessInformation;
        directors_information: DirectorsInformation;
        documents_upload: DocumentsUpload;
        email_confirmed: boolean;
        incorporation_number_confirmed: boolean;
        tax_identification_confirmed: boolean;
    };
    created_at: string;
    updated_at: string;
}

export interface BusinessResponse extends BaseAPIResponse {
    data: Business;
}
