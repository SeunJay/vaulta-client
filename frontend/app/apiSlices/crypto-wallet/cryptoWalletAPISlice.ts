import { BaseAPIResponse } from "@/types";
import { apiService } from "../index";
import {
    CreateCryptoWalletPayload,
    FetchCryptoWalletsResponse,
} from "./cryptoWalletAPI.types";
import { FormattedAccountsResponse } from "../accounts/accountsAPI.types";

export const cryptoWalletAPISlice = apiService
    .enhanceEndpoints({
        addTagTypes: ["Wallets"],
    })
    .injectEndpoints({
        endpoints: build => ({
            createCryptoWallet: build.mutation<
                BaseAPIResponse,
                CreateCryptoWalletPayload
            >({
                query: data => ({
                    method: "POST",
                    url: "/crypto-wallet",
                    data: { ...data },
                }),
                invalidatesTags: ["Wallets"],
            }),
            fetchCryptoWallets: build.query<FormattedAccountsResponse, null>({
                query: data => ({
                    method: "GET",
                    url: "/crypto-wallet",
                }),
                providesTags: ["Wallets"],
                transformResponse: (response: FetchCryptoWalletsResponse) => {
                    return {
                        message: response.message,
                        status: response.status,
                        accounts: response.data.crypto_wallets.map(account => ({
                            id: account.id,
                            business_id: account.business_id,
                            balance: account.balance.available,
                            balance_id: account.asset_id,
                            wallet_address: account.wallet_address,
                            network: account.network,
                            currency: account.display_symbol,
                            status: account.status,
                            details: account.details,
                            created_at: account.created_at,
                            updated_at: account.updated_at,
                        })),
                    };
                },
            }),
        }),
    });

export const { useCreateCryptoWalletMutation, useFetchCryptoWalletsQuery } =
    cryptoWalletAPISlice;
