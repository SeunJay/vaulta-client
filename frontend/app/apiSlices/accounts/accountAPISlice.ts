import { BaseAPIResponse } from "@/types";
import { apiService } from "../index";
import {
    FetchAccountsResponse,
    FormattedAccountsResponse,
} from "./accountsAPI.types";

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
                        accounts: response.data.accounts.map(account => ({
                            id: account.id,
                            business_id: account.business_id,
                            balance: account.balance.available,
                            balance_id: account.balance_id,
                            wallet_address: "",
                            network: "",
                            currency: account.currency,
                            status: account.status,
                            details: account.default_account_details,
                            created_at: account.created_at,
                            updated_at: account.updated_at,
                        })),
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
        }),
    });

export const { useCreateAccountMutation, useFetchAccountsQuery } =
    accountsAPISlice;
