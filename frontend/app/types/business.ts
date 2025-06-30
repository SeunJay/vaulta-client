import { BaseAPIResponse } from ".";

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
    };
    created_at: string;
    updated_at: string;
}

export interface AllBusinessesResponse extends BaseAPIResponse {
    data: {
        businesses: Business[];
        pageInfo: {
            totalCount: number;
            page: number;
            hasNextPage: boolean;
            next_cursor: string;
            previous_cursor: string;
        };
    };
}

export interface SingleBusinessResponse extends BaseAPIResponse {
    data: Business;
}

export interface Director {
    id: string;
    business_id: string;
    title: string;
    is_ubo: boolean;
    full_name: string;
    first_name: string;
    last_name: string;
    middle_name: string;
    phone_number: string;
    gender: string;
    email: string;
    date_of_birth: string;
    valid_id_type: string;
    valid_id_number: string;
    country_of_residence: string;
    citizenship: string;
    status: string;
    shares_held: number;
    bvn: string;
    bvn_verified: boolean;
    address: string;
    state: string;
    city: string;
    postal_code: string;
    valid_id_url: string;
    proof_of_address_url: string;
    pep: boolean;
    pep_verified: boolean;
    director_decision_history: {
        status: string;
        history: KybHistory[];
    };
    created_at: string;
    updated_at: string;
}

export interface FormattedDirector {
    id: string;
    title: string;
    business_id: string;
    is_ubo: boolean;
    full_name: string;
    first_name: string;
    last_name: string;
    middle_name: string;
    phone_number: string;
    gender: string;
    email: string;
    date_of_birth: string;
    valid_id_type: string;
    valid_id_number: string;
    country_of_residence: string;
    citizenship: string;
    shares: number;
    bvn: string;
    address: string;
    state: string;
    city: string;
    postal_code: string;
    valid_id_url: string;
    proof_of_address_url: string;
    pep: string;
    status: string;
    history: {
        status: string;
        history: KybHistory[];
    };
}

export interface Entity {
    id: string;
    name: string;
    business_id: string;
    incorporation_number: string;
    shares_held: number;
    country_of_incorporation: string;
    country_of_operation: string;
    incorporation_date: string;
    status: string;
    address: string;
    state: string;
    postal_code: string;
    incorporation_certificate_url: string;
    shareholding_details_url: string;
    pep: boolean;
    pep_verified: boolean;
    entity_decision_history: {
        status: string;
        history: KybHistory[];
    };
    created_at: string;
    updated_at: string;
}

export interface FormattedEntity {
    id: string;
    name: string;
    business_id: string;
    incorporation_number: string;
    shares_held: number;
    country_of_incorporation: string;
    incorporation_date: string;
    country_of_operation: string;
    status: string;
    address: string;
    state: string;
    postal_code: string;
    incorporation_certificate_url: string;
    shareholding_details_url: string;
    pep: boolean;
    pep_verified: boolean;
    history: {
        status: string;
        history: KybHistory[];
    };
    created_at: string;
    updated_at: string;
}

export interface BusinessDirectorsResponse extends BaseAPIResponse {
    data: {
        directors: Director[];
        pageInfo: {
            totalCount: number;
            page: number;
            hasNextPage: boolean;
            next_cursor: string;
            previous_cursor: string;
        };
    };
}

export interface FormattedBusinessDirectorsResponse {
    directors: FormattedDirector[];
    pageInfo: {
        totalCount: number;
        page: number;
        hasNextPage: boolean;
        next_cursor: string;
        previous_cursor: string;
    };
}

export interface SingleDirectorResponse extends BaseAPIResponse {
    data: Director;
}

export interface FormattedBusinessDirector {
    id: string;
    title: string;
    business_id: string;
    is_ubo: boolean;
    full_name: string;
    first_name: string;
    last_name: string;
    middle_name: string;
    phone_number: string;
    gender: string;
    email: string;
    date_of_birth: string;
    valid_id_type: string;
    valid_id_number: string;
    country_of_residence: string;
    citizenship: string;
    shares: number;
    bvn: string;
    address: string;
    state: string;
    city: string;
    postal_code: string;
    valid_id_url: string;
    proof_of_address_url: string;
    pep: string;
    status: string;
    valid_id_file: File | null;
    proof_of_address_file: File | null;
    history: {
        status: string;
        history: KybHistory[];
    };
}

export interface EntityWithSharesResponse extends BaseAPIResponse {
    data: {
        entities: Entity[];
        pageInfo: {
            totalCount: number;
            page: number;
            hasNextPage: boolean;
            next_cursor: string;
            previous_cursor: string;
        };
    };
}

export interface FormattedEntityWithSharesResponse {
    entities: FormattedEntity[];
    pageInfo: {
        totalCount: number;
        page: number;
        hasNextPage: boolean;
        next_cursor: string;
        previous_cursor: string;
    };
}

export interface FormattedSingleEntityWithSharesResponse
    extends BaseAPIResponse {
    data: {
        id: string;
        name: string;
        business_id: string;
        incorporation_number: string;
        shares_held: number;
        country_of_incorporation: string;
        country_of_operation: string;
        incorporation_date: string;
        status: string;
        address: string;
        state: string;
        postal_code: string;
        incorporation_certificate_url: string;
        shareholding_details_url: string;
        pep: boolean;
        pep_verified: boolean;
        entity_decision_history: {
            status: string;
            history: KybHistory[];
        };
        created_at: string;
        updated_at: string;
    };
}

export interface FormattedSingleEntityWithShares {
    id: string;
    name: string;
    business_id: string;
    incorporation_number: string;
    shares_held: number;
    country_of_incorporation: string;
    country_of_operation: string;
    incorporation_date: string;
    status: string;
    address: string;
    state: string;
    postal_code: string;
    incorporation_certificate_url: string;
    shareholding_details_url: string;
    pep: boolean;
    pep_verified: boolean;
    entity_decision_history: {
        status: string;
        history: KybHistory[];
    };
    incorporation_certificate: File | null;
    shareholding_details: File | null;
    created_at: string;
    updated_at: string;
}

export interface BiometricsInfo {
    id: string;
    business_id: string;
    email: string;
    name: string;
    first_name: string;
    last_name: string;
    middle_name: string;
    city: string;
    status: string;
    date_of_birth: string;
    document_number: string;
    document_type: string;
    emission_date: string;
    expiration_date: string;
    issue_country: string;
    nationality: string;
    personal_number: string;
    sex: string;
    selfie_photo_url: string;
    verification_provider: string;
    verification_id: string;
    created_at: string;
    updated_at: string;
}

export interface BiometricsInfoResponse extends BaseAPIResponse {
    data: BiometricsInfo;
}

export interface BusinessDocument {
    id: string;
    business_id: string;
    document_type: string;
    url: string;
    created_at: string;
    updated_at: string;
}

export interface BusinessDocumentsResponse extends BaseAPIResponse {
    data: {
        documents: BusinessDocument[];
        pageInfo: {
            totalCount: number;
            page: number;
            hasNextPage: boolean;
            next_cursor: string;
            previous_cursor: string;
        };
    };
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
