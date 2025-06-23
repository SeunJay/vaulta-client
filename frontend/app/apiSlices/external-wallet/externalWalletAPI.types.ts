import { BaseAPIResponse } from "@/types";
import { FormattedBeneficiary } from "../beneficiary/beneficiaryAPI.types";

export interface CryptoBeneficiaryPayload {
    wallet_name: string;
    wallet_address: string;
    network: string;
    token: string;
    description?: string;
}

export interface ExternalWallet {
    id: string;
    business_id: string;
    provider_reference: string;
    asset_id: string;
    provider: string;
    wallet_name: string;
    wallet_address: string;
    currency: string;
    network: string;
    status: string;
    created_at: string;
    updated_at: string;
}

export interface FetchExternalWalletsResponse extends BaseAPIResponse {
    data: {
        external_wallets: ExternalWallet[];
        pageInfo: {
            hasNextPage: boolean;
            next_cursor: string;
            page: number;
            previous_cursor: string;
            totalCount: number;
        };
    };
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
