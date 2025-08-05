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
    useCalculateFeesMutation,
    useCalculateCryptoFeesMutation,
    useCalculateInstantFXFeesMutation,
} = feesAPISlice;
