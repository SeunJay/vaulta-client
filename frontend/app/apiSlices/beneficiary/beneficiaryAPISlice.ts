import { apiService } from "../index";
import { BaseAPIResponse } from "@/types";
import {
    BeneficiaryPayload,
    FetchBeneficiariesResponse,
    FetchFormattedBeneficiariesResponse,
} from "./beneficiaryAPI.types";
import { assignBackgroundColors, formatDateAsText } from "@/lib/utils";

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
                        account_name: `${beneficiary.account_name} * ${beneficiary.currency} * ${beneficiary.backgroundColor}`,
                        network: "",
                        created_at: formatDateAsText(beneficiary.created_at),
                    }));

                    return {
                        beneficiaries,
                        pageInfo: {
                            ...response.data.pageInfo,
                        },
                    };
                },
            }),
            deleteBeneficiary: build.mutation<BaseAPIResponse, { id: string }>({
                query: data => ({
                    method: "DELETE",
                    url: `/beneficiary/${data.id}`,
                }),
                invalidatesTags: ["Beneficiary"],
            }),
        }),
    });

export const {
    useCreateBeneficiaryMutation,
    useFetchBeneficiariesQuery,
    useDeleteBeneficiaryMutation,
} = beneficiaryAPISlice;
