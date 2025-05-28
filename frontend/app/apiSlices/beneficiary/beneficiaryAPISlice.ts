import { apiService } from "../index";
import { BaseAPIResponse } from "@/types";
import {
    BeneficiaryPayload,
    FetchBeneficiariesResponse,
} from "./beneficiaryAPI.types";

export const beneficiaryAPISlice = apiService
    .enhanceEndpoints({
        addTagTypes: ["Beneficiary"],
    })
    .injectEndpoints({
        endpoints: build => ({
            createBeneficiary: build.mutation<
                BaseAPIResponse,
                BeneficiaryPayload
            >({
                query: data => ({
                    method: "POST",
                    url: "/beneficiary",
                    data: { ...data },
                }),
                invalidatesTags: ["Beneficiary"],
            }),
            fetchBeneficiaries: build.query<FetchBeneficiariesResponse, null>({
                query: () => ({
                    method: "GET",
                    url: "/beneficiary",
                }),
                providesTags: ["Beneficiary"],
            }),
        }),
    });

export const { useCreateBeneficiaryMutation, useFetchBeneficiariesQuery } =
    beneficiaryAPISlice;
