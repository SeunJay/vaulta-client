import { apiService } from "../index";
import { BaseAPIResponse } from "@/types";

export const beneficiaryAPISlice = apiService
    .enhanceEndpoints({
        addTagTypes: ["Beneficiary"],
    })
    .injectEndpoints({
        endpoints: build => ({
            createBeneficiary: build.query<BaseAPIResponse, null>({
                query: () => ({
                    method: "POST",
                    url: "/beneficiary",
                }),
                providesTags: ["Beneficiary"],
            }),
        }),
    });

export const { useCreateBeneficiaryQuery } = beneficiaryAPISlice;
