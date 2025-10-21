import { apiService } from "../index";
import { BaseAPIResponse } from "@/types";
import { v4 as uuidv4 } from "uuid";
import {
    BeneficiariesParams,
    BeneficiaryPayload,
    FetchBeneficiariesResponse,
    FetchBeneficiaryResponse,
    FetchFormattedBeneficiariesResponse,
    FetchFormattedBeneficiaryResponse,
    UpdateBeneficiaryPayload,
} from "./beneficiaryAPI.types";
import {
    assignBackgroundColors,
    formatDateAsText,
    formFilterQuery,
    removeEmptyObjectKeys,
} from "@/lib/utils";
import { IAddBeneficiaryForm } from "@/components/modals/beneficiaries/_partial/validationSchema";
import { countryCodeToNameMap } from "@/constants/maps";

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
            updateBeneficiary: build.mutation<
                BaseAPIResponse,
                UpdateBeneficiaryPayload
            >({
                query: data => ({
                    method: "PATCH",
                    url: `/beneficiary/${data.id}`,
                    data: { ...data },
                }),
                invalidatesTags: ["Beneficiary"],
            }),
            fetchBeneficiaries: build.query<
                FetchFormattedBeneficiariesResponse,
                BeneficiariesParams
            >({
                query: ({
                    cursor = "",
                    limit = 10,
                    searchTerm = "",
                    filter,
                }) => {
                    let filterQuery = "";

                    const trimmedFilterQuery = filter
                        ? removeEmptyObjectKeys(filter)
                        : {};

                    if (
                        trimmedFilterQuery &&
                        Object.keys(trimmedFilterQuery).length > 0
                    ) {
                        filterQuery = formFilterQuery(trimmedFilterQuery);
                    }

                    if (searchTerm.length > 0) {
                        filterQuery = `filter=account_name|like|${searchTerm}&logic=or`;
                    }

                    const url =
                        filterQuery.length > 0
                            ? `/beneficiary?cursor=${cursor}&limit=${limit}&${filterQuery}`
                            : `/beneficiary?cursor=${cursor}&limit=${limit}`;
                    return {
                        method: "GET",
                        url,
                    };
                },
                providesTags: ["Beneficiary"],
                transformResponse: (response: FetchBeneficiariesResponse) => {
                    const beneficiaries = assignBackgroundColors(
                        response.data.beneficiaries,
                    ).map(beneficiary => ({
                        ...beneficiary,
                        account_number: beneficiary.account_number || "N/A",
                        bank_name: beneficiary.bank_name || "N/A",
                        customId: uuidv4(),
                        account_name: `${beneficiary.account_name} * ${beneficiary.currency} * ${beneficiary.backgroundColor}`,
                        network: "",
                        country: countryCodeToNameMap[beneficiary.country],
                        payment_method:
                            beneficiary.payment_method.toUpperCase(),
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
            fetchSingleBeneficiary: build.query<
                FetchFormattedBeneficiaryResponse,
                { id: string }
            >({
                query: data => ({
                    method: "GET",
                    url: `/beneficiary/${data.id}`,
                }),
                providesTags: ["Beneficiary"],
                transformResponse: (response: FetchBeneficiaryResponse) => {
                    const beneficiary = response.data;
                    const formattedBeneficiary: IAddBeneficiaryForm = {
                        account_name: beneficiary.account_name,
                        country: countryCodeToNameMap[beneficiary.country],
                        currency: beneficiary.currency,
                        address: beneficiary.address,
                        bank_address: beneficiary.bank_address,
                        state: beneficiary.state,
                        city: beneficiary.city,
                        zip_code: beneficiary.zip_code,
                        account_number: beneficiary.account_number,
                        swift_code: beneficiary.swift_code,
                        sepa_swift_code: beneficiary.swift_code,
                        sort_code: beneficiary.sort_code,
                        bank_code: beneficiary.bank_code,
                        bank_name: beneficiary.bank_name,
                        network: beneficiary.network,
                        routing_number: beneficiary.routing_number,
                        asset: beneficiary.currency,
                        wallet_address: beneficiary.account_number,
                        wire_routing_number: beneficiary.routing_number,
                        swift_routing_number: beneficiary.routing_number,
                        ach_account_type: beneficiary.swift_code,
                        payment_method:
                            beneficiary.payment_method.toUpperCase(),
                        email: beneficiary.email,
                        first_name: "",
                        last_name: "",
                        mobile_number: "",
                        momo_provider: "",
                    };

                    return {
                        beneficiary: formattedBeneficiary,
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
    useUpdateBeneficiaryMutation,
    useFetchBeneficiariesQuery,
    useFetchSingleBeneficiaryQuery,
    useDeleteBeneficiaryMutation,
} = beneficiaryAPISlice;
