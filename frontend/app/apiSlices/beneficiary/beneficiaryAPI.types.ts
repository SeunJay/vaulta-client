import { IAddBeneficiaryForm } from "@/components/modals/beneficiaries/_partial/validationSchema";
import { BaseAPIResponse, GenericObject } from "@/types";

export interface BeneficiariesParams {
    cursor?: string;
    limit?: number;
    searchTerm?: string;
    filter?: GenericObject;
}

export interface BeneficiaryPayload {
    account_name: string;
    account_number: string;
    ach_account_type?: "savings";
    address?: string;
    bank_address?: string;
    bank_code?: string;
    bank_name: string;
    city?: string;
    country: string;
    currency: string;
    email?: string;
    payment_method: string;
    routing_number?: string;
    sort_code?: string;
    state?: string;
    swift_code?: string;
    zip_code?: string;
}

export interface UpdateBeneficiaryPayload extends BeneficiaryPayload {
    id: string;
}

export interface Beneficiary {
    account_name: string;
    account_number: string;
    address: string;
    bank_address: string;
    bank_code: string;
    bank_name: string;
    business_id: string;
    city: string;
    country: string;
    country_account_type: string;
    created_at: string;
    currency: string;
    network: string;
    email: string;
    id: string;
    payment_method: string;
    routing_number: string;
    sort_code: string;
    state: string;
    status: string;
    swift_code: string;
    updated_at: string;
    zip_code: string;
    mobile_number: string;
    momo_provider: string;
}

export interface FetchBeneficiariesResponse extends BaseAPIResponse {
    data: {
        beneficiaries: Beneficiary[];
        pageInfo: {
            hasNextPage: boolean;
            next_cursor: string;
            page: number;
            previous_cursor: string;
            totalCount: number;
        };
    };
}

export interface FormattedBeneficiary extends Beneficiary {
    customId: string;
    backgroundColor: string;
}

export interface FetchFormattedBeneficiariesResponse {
    beneficiaries: FormattedBeneficiary[];
    pageInfo: {
        hasNextPage: boolean;
        next_cursor: string;
        page: number;
        previous_cursor: string;
        totalCount: number;
    };
}

export interface FetchBeneficiaryResponse extends BaseAPIResponse {
    data: Beneficiary;
}

export interface FetchFormattedBeneficiaryResponse {
    beneficiary: IAddBeneficiaryForm;
}
