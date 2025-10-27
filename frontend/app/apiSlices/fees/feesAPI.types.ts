import { BaseAPIResponse } from "@/types";

export interface FeePayload {
    amount: number;
    currency: string;
    transaction_type: string;
    country?: string;
    momo_provider?: string;
    payment_method?: string;
}

export interface InstantFXFeePayload {
    amount: number;
    from_currency: string;
    to_currency: string;
    from_network: string;
    to_network: string;
    source_type: string;
}

export interface CryptoFeePayload {
    amount: number;
    external_wallet_id: string;
    narration: string;
    network: string;
    token: string;
    transfer_type: string;
    wallet_address: string;
}

export interface FetchFeeResponse extends BaseAPIResponse {
    data: {
        amount: number;
        fee: number;
        to_debit: number;
        to_credit: number;
        currency: string;
    };
}

export interface FetchCryptoFeeResponse extends BaseAPIResponse {
    data: {
        fee: number;
        network_fee: number;
    };
}

export interface FetchInstantFXFeeResponse extends BaseAPIResponse {
    data: {
        from_amount: number;
        from_currency: string;
        fee_amount: number;
        fee_currency: string;
    };
}
