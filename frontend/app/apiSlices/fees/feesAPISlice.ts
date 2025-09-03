import { BaseAPIResponse } from "@/types";
import { apiService } from "../index";
import {
    CryptoFeePayload,
    FeePayload,
    FetchCryptoFeeResponse,
    FetchFeeResponse,
    FetchInstantFXFeeResponse,
    InstantFXFeePayload,
} from "./feesAPI.types";

export const feesAPISlice = apiService
    .enhanceEndpoints({
        addTagTypes: ["Fees"],
    })
    .injectEndpoints({
        endpoints: build => ({
            calculateFees: build.mutation<FetchFeeResponse, FeePayload>({
                query: data => ({
                    method: "PATCH",
                    url: "/fee",
                    data: { ...data },
                }),
                invalidatesTags: ["Fees"],
            }),

            calculateCryptoFees: build.mutation<
                FetchCryptoFeeResponse,
                CryptoFeePayload
            >({
                query: data => ({
                    method: "PATCH",
                    url: "/fee/crypto",
                    data: { ...data },
                }),
                invalidatesTags: ["Fees"],
            }),

            fetchInstantFXFees: build.query<
                FetchInstantFXFeeResponse,
                InstantFXFeePayload
            >({
                query: ({ from_currency, to_currency, amount }) => ({
                    method: "GET",
                    url: `/fee/instant-fx?from_currency=${from_currency}&to_currency=${to_currency}&amount=${amount}`,
                }),
                providesTags: ["Fees"],
            }),
            calculateInstantFXFees: build.mutation<
                FetchInstantFXFeeResponse,
                InstantFXFeePayload
            >({
                query: data => ({
                    method: "PATCH",
                    url: "/fee/instant-fx",
                    data: { ...data },
                }),
                invalidatesTags: ["Fees"],
            }),
        }),
    });

export const {
    useFetchInstantFXFeesQuery,
    useCalculateFeesMutation,
    useCalculateCryptoFeesMutation,
    useCalculateInstantFXFeesMutation,
} = feesAPISlice;
