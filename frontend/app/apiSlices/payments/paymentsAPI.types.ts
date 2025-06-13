export interface CryptoPaymentPayload {
    amount: number;
    narration: string;
    token: string;
    two_fa_code: string;
    external_wallet_id: string;
}
