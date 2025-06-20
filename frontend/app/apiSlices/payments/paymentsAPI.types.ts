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
