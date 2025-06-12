import { BaseAPIResponse } from "@/types";
import { apiService } from "../index";
import { FeePayload } from "./feesAPI.types";

export const feesAPISlice = apiService
    .enhanceEndpoints({
        addTagTypes: ["Fees"],
    })
    .injectEndpoints({
        endpoints: build => ({
            calculateFees: build.mutation<BaseAPIResponse, FeePayload>({
                query: data => ({
                    method: "PATCH",
                    url: "/fees/crypto",
                    data: { ...data },
                }),
                invalidatesTags: ["Fees"],
            }),
        }),
    });

export const { useCalculateFeesMutation } = feesAPISlice;
