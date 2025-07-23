import { BaseAPIResponse } from "@/types";

export interface FeePayload {
    amount: number;
    currency: string;
    transaction_type: string;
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
    };
}

export interface FetchCryptoFeeResponse extends BaseAPIResponse {
    data: {
        fee: number;
        network_fee: number;
    };
}
