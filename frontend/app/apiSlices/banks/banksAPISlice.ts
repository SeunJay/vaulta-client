import { apiService } from "../index";
import {
    AccountNameEnquiryResponse,
    FetchBanksParams,
    FetchBanksResponse,
    FormattedBanksResponse,
    IAccountNameEnquiryParams,
} from "./banksAPI.types";

export const banksAPISlice = apiService
    .enhanceEndpoints({
        addTagTypes: ["Banks"],
    })
    .injectEndpoints({
        endpoints: build => ({
            fetchBanks: build.query<FormattedBanksResponse, FetchBanksParams>({
                query: ({ country }) => ({
                    method: "GET",
                    url: `/banks?country=${country}`,
                }),
                providesTags: ["Banks"],
                transformResponse: (response: FetchBanksResponse) => {
                    const banks = response.data.map(bank => ({
                        label: bank.name,
                        value: bank.name,
                        bank_code: bank.bank_code,
                    }));

                    return {
                        banks,
                    };
                },
            }),
            fetchAccountName: build.query<
                AccountNameEnquiryResponse,
                IAccountNameEnquiryParams
            >({
                query: ({ account_number, bank_code }) => ({
                    method: "GET",
                    url: `/banks/resolve/${account_number}/${bank_code}`,
                }),
                providesTags: ["Banks"],
            }),
        }),
    });

export const { useFetchBanksQuery, useLazyFetchAccountNameQuery } =
    banksAPISlice;
