import { BaseAPIResponse } from "@/types";
import { apiService } from "../index";
import {
    FetchAccountResponse,
    FetchAccountsResponse,
    FormattedAccountResponse,
    FormattedAccountsResponse,
} from "./accountsAPI.types";
import formatCash from "@/lib/formatCash";

export const accountsAPISlice = apiService
    .enhanceEndpoints({
        addTagTypes: ["Wallets"],
    })
    .injectEndpoints({
        endpoints: build => ({
            fetchAccounts: build.query<FormattedAccountsResponse, null>({
                query: () => ({
                    method: "GET",
                    url: "/account",
                }),
                providesTags: ["Wallets"],
                transformResponse: (response: FetchAccountsResponse) => {
                    return {
                        message: response.message,
                        status: response.status,
                        accounts: response.data.accounts.map(account => {
                            const balance = account.balance.has_minor
                                ? Number(account.balance.available) / 100
                                : Number(account.balance.available);
                            return {
                                id: account.id,
                                business_id: account.business_id,
                                balance: formatCash("", balance) as string,
                                account_name:
                                    account.default_account_details
                                        ?.account_name,
                                balance_id: account.balance_id,
                                wallet_address: "",
                                network: "",
                                currency: account.currency,
                                status: account.status,
                                details: account.default_account_details,
                                created_at: account.created_at,
                                updated_at: account.updated_at,
                            };
                        }),
                    };
                },
            }),
            fetchOneAccount: build.query<
                FormattedAccountResponse,
                { id: string }
            >({
                query: ({ id }) => ({
                    method: "GET",
                    url: `/account/${id}`,
                }),
                providesTags: ["Wallets"],
                transformResponse: (response: FetchAccountResponse) => {
                    const account = response.data;

                    return {
                        data: {
                            id: account.id,
                            business_id: account.business_id,
                            balance: account.balance.available,
                            account_name:
                                account.default_account_details?.account_name,
                            balance_id: account.balance_id,
                            currency: account.currency,
                            status: account.status,
                            wallet_address: "",
                            network: "",
                            details: account.default_account_details,
                            created_at: account.created_at,
                            updated_at: account.updated_at,
                        },
                    };
                },
            }),
            createAccount: build.mutation<
                BaseAPIResponse,
                { currency: string }
            >({
                query: data => ({
                    method: "POST",
                    url: "/account",
                    data: { ...data },
                }),
                invalidatesTags: ["Wallets"],
            }),
            requestAccount: build.mutation<
                BaseAPIResponse,
                { currency: string }
            >({
                query: data => ({
                    method: "POST",
                    url: "/account/request",
                    data: { ...data },
                }),
                invalidatesTags: ["Wallets"],
            }),
        }),
    });

export const {
    useCreateAccountMutation,
    useRequestAccountMutation,
    useFetchAccountsQuery,
    useFetchOneAccountQuery,
} = accountsAPISlice;
