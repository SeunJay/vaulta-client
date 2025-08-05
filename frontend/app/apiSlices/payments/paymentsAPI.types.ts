import { Currency, Network, TransactionSource } from "@/types/payout";

export interface CryptoPaymentPayload {
    amount: number;
    narration: string;
    token: string;
    two_fa_code: string;
    external_wallet_id: string;
    network: string;
}

export interface InternalPaymentPayload {
    account_id: string;
    beneficiary_id: string;
    amount: number;
    currency: string;
    narration: string;
    two_fa_code: string;
}

export interface SwapCurrencyPayload {
    destination: TransactionSource;
    destination_id: string;
    from_amount: number;
    from_currency: string;
    from_network?: string;
    narration: string;
    source: TransactionSource;
    source_id: string;
    to_currency: string;
    to_network?: string;
    two_fa_code: string;
}

export interface InstantFXPayload {
    destination: string;
    destination_id: string;
    from_amount: number;
    from_currency: string;
    from_network?: string;
    narration: string;
    source: string;
    source_id: string;
    to_currency: string;
    to_network?: string;
    transfer_funding_source_type: string;
    two_fa_code: string;
}
