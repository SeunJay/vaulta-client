import { apiService } from "../index";
import { BaseAPIResponse } from "@/types";
import {
    BeneficiaryPayload,
    FetchBeneficiariesResponse,
    FetchFormattedBeneficiariesResponse,
} from "./beneficiaryAPI.types";
import { assignBackgroundColors } from "@/lib/utils";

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
            fetchBeneficiaries: build.query<
                FetchFormattedBeneficiariesResponse,
                null
            >({
                query: () => ({
                    method: "GET",
                    url: "/beneficiary",
                }),
                providesTags: ["Beneficiary"],
                transformResponse: (response: FetchBeneficiariesResponse) => {
                    const beneficiaries = assignBackgroundColors(
                        response.data.beneficiaries,
                    ).map(beneficiary => ({
                        ...beneficiary,
                        network: "",
                    }));

                    return {
                        beneficiaries,
                    };
                },
            }),
        }),
    });

export const { useCreateBeneficiaryMutation, useFetchBeneficiariesQuery } =
    beneficiaryAPISlice;
