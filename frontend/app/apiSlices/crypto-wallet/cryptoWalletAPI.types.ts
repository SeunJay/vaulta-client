import { BaseAPIResponse } from "@/types";

export interface CreateCryptoWalletPayload {
    network: string;
    token: string;
}

export interface CryptoWallet {
    id: string;
    asset_id: string;
    balance: {
        total: "0";
        balance: "0";
        lockedAmount: "0";
        available: "0";
        pending: "0";
    };
    business_id: string;
    created_at: string;
    display_name: string;
    display_symbol: string;
    network: string;
    provider: string;
    provider_reference: string;
    status: string;
    updated_at: string;
    wallet_address: string;
}

export interface FetchCryptoWalletsResponse extends BaseAPIResponse {
    data: {
        crypto_wallets: CryptoWallet[];
    };
}
