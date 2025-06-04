import { BaseAPIResponse } from "@/types";
import { AccountDetails } from "../accounts/accountsAPI.types";

export interface CreateCryptoWalletPayload {
    network: string;
    token: string;
}

export interface CryptoWallet {
    id: string;
    asset_id: string;
    wallet_address: string;
    balance_id: string;
    balance: {
        total: string;
        balance: string;
        locked_amount: string;
        available: string;
        pending: string;
    };
    business_id: string;
    display_name: string;
    display_symbol: string;
    network: string;
    provider: string;
    provider_reference: string;
    details: AccountDetails | null;
    status: string;
    created_at: string;
    updated_at: string;
}

export interface FetchCryptoWalletsResponse extends BaseAPIResponse {
    data: {
        crypto_wallets: CryptoWallet[];
    };
}

export interface FetchCryptoWalletResponse extends BaseAPIResponse {
    data: CryptoWallet;
}
