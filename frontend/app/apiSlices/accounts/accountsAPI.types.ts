import { BaseAPIResponse } from "@/types";

export interface Account {
    id: string;
    business_id: string;
    balance_id: string;
    default_account_details_id: string | null;
    currency: string;
    status: string;
    created_at: string;
    updated_at: string;
}

export interface FormattedAccount {
    id: string;
    business_id: string;
    balance: string;
    balance_id?: string;
    wallet_address?: string;
    network?: string;
    currency: string;
    status: string;
    created_at: string;
    updated_at: string;
}

export interface FetchAccountsResponse extends BaseAPIResponse {
    data: {
        accounts: Account[];
    };
}

export interface FormattedAccountsResponse extends BaseAPIResponse {
    accounts: FormattedAccount[];
}
