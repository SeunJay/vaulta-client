import { BaseAPIResponse } from "@/types";

interface Bank {
    name: string;
    bank_code: string;
}

interface FormattedBank {
    label: string;
    value: string;
    bank_code: string;
}

export interface IAccountNameEnquiryParams {
    account_number: string;
    bank_code: string;
}

export interface FetchBanksResponse extends BaseAPIResponse {
    data: Bank[];
}

export interface FetchBanksParams {
    country?: string;
}

export interface FormattedBanksResponse {
    banks: FormattedBank[];
}

export interface AccountNameEnquiryResponse extends BaseAPIResponse {
    data: {
        account_name: string;
        account_number: string;
        bank_code: string;
        bank_name: string;
    };
}
