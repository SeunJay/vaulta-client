import { BaseAPIResponse } from "@/types";
import { apiService } from "../index";
import {
    CreateCryptoWalletPayload,
    FetchCryptoWalletResponse,
    FetchCryptoWalletsResponse,
} from "./cryptoWalletAPI.types";
import {
    FormattedAccountResponse,
    FormattedAccountsResponse,
} from "../accounts/accountsAPI.types";
import formatCash from "@/lib/formatCash";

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
                            account_name: account.display_name,
                            balance: formatCash(
                                "",
                                Number(account.balance.available),
                            ) as string,
                            balance_id: account.asset_id,
                            wallet_address: account.wallet_address,
                            network: account.network,
                            details: account.details,
                            currency: account.display_symbol,
                            status: account.status,
                            created_at: account.created_at,
                            updated_at: account.updated_at,
                        })),
                    };
                },
            }),
            fetchOneCryptoWallet: build.query<
                FormattedAccountResponse,
                { id: string }
            >({
                query: ({ id }) => ({
                    method: "GET",
                    url: `/crypto-wallet/${id}`,
                }),
                providesTags: ["Wallets"],
                transformResponse: (response: FetchCryptoWalletResponse) => {
                    const account = response.data;

                    return {
                        data: {
                            id: account.id,
                            business_id: account.business_id,
                            balance: account.balance.available,
                            account_name: account.display_name,
                            balance_id: account.balance_id,
                            currency: account.display_symbol,
                            status: account.status,
                            wallet_address: account.wallet_address,
                            network: account.network,
                            details: account.details,
                            created_at: account.created_at,
                            updated_at: account.updated_at,
                        },
                    };
                },
            }),
        }),
    });

export const {
    useCreateCryptoWalletMutation,
    useFetchCryptoWalletsQuery,
    useFetchOneCryptoWalletQuery,
} = cryptoWalletAPISlice;
