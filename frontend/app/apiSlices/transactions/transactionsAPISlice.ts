import { BaseAPIResponse } from "@/types";
import { apiService } from "../index";

export const transactionsAPISlice = apiService
    .enhanceEndpoints({
        addTagTypes: ["Transactions"],
    })
    .injectEndpoints({
        endpoints: build => ({
            fetchTransactions: build.query<BaseAPIResponse, null>({
                query: data => ({
                    method: "GET",
                    url: "/transaction",
                }),
                providesTags: ["Transactions"],
            }),
        }),
    });

export const { useFetchTransactionsQuery } = transactionsAPISlice;
