import { BaseAPIResponse } from "@/types";

export interface AccountDetails {
    id: string;
    account_id: string;
    provider: string;
    account_type: string;
    country: string;
    account_name: string;
    account_number: string;
    bank_name: string;
    bank_address: string;
    country_transfer_code_type: string;
}

export interface Account {
    id: string;
    business_id: string;
    balance_id: string;
    default_account_details: AccountDetails | null;
    balance: {
        total: string;
        pending: string;
        locked_amount: string;
        available: string;
        currency: string;
        has_minor: boolean;
    };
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
    account_name?: string;
    wallet_address?: string;
    network?: string;
    details?: AccountDetails | null;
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

export interface FetchAccountResponse extends BaseAPIResponse {
    data: Account;
}

export interface FormattedAccountResponse {
    data: FormattedAccount;
}
