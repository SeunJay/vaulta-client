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
import { formatParams, removeEmptyObjectKeys } from "@/lib/utils";

export const feesAPISlice = apiService
    .enhanceEndpoints({
        addTagTypes: ["Fees"],
    })
    .injectEndpoints({
        endpoints: build => ({
            fetchFees: build.query<FetchFeeResponse, FeePayload>({
                query: data => {
                    const {
                        amount,
                        transaction_type,
                        currency,
                        ...otherParams
                    } = data;

                    const trimmedParams = otherParams
                        ? removeEmptyObjectKeys(otherParams)
                        : {};
                    const formattedParams = formatParams(trimmedParams);

                    const url = `/fee?amount=${amount}&transaction_type=${transaction_type}&currency=${currency}${formattedParams}`;

                    return {
                        method: "GET",
                        url,
                    };
                },
                providesTags: ["Fees"],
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
                query: ({
                    from_currency,
                    to_currency,
                    amount,
                    to_network,
                    from_network,
                    source_type,
                }) => ({
                    method: "GET",
                    url: `/fee/instant-fx?from_currency=${from_currency}&to_currency=${to_currency}&from_network=${from_network}&to_network=${to_network}&source_type=${source_type}&amount=${amount}`,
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
    useFetchFeesQuery,
    useCalculateCryptoFeesMutation,
    useCalculateInstantFXFeesMutation,
} = feesAPISlice;
