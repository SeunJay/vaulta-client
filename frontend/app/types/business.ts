import { BaseAPIResponse } from ".";

export interface BiometricsInfo {
    id: string;
    business_id: string;
    email: string;
    name: string;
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
