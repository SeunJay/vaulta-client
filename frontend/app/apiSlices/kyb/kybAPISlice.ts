import { apiService } from "../index";
import { BaseAPIResponse } from "@/types";
import {
    CompanyInfoPayload,
    ContactPersonInfoPayload,
    EntityAddressPayload,
    TransactionProfilePayload,
} from "./kybAPI.types";

export const kybAPISlice = apiService
    .enhanceEndpoints({
        addTagTypes: ["Business"],
    })
    .injectEndpoints({
        endpoints: build => ({
            submitCompanyInfo: build.mutation<
                BaseAPIResponse,
                CompanyInfoPayload
            >({
                query: data => ({
                    method: "PATCH",
                    url: `/kyb/submit-company-info`,
                    data: { ...data },
                }),
                invalidatesTags: ["Business"],
            }),
            resubmitCompanyInfo: build.mutation<
                BaseAPIResponse,
                CompanyInfoPayload
            >({
                query: data => ({
                    method: "PATCH",
                    url: `/kyb/resubmit-company-info`,
                    data: { ...data },
                }),
                invalidatesTags: ["Business"],
            }),
            submitTransactionProfile: build.mutation<
                BaseAPIResponse,
                TransactionProfilePayload
            >({
                query: data => ({
                    method: "PATCH",
                    url: `/kyb/submit-txn-profile`,
                    data: { ...data },
                }),
                invalidatesTags: ["Business"],
            }),
            resubmitTransactionProfile: build.mutation<
                BaseAPIResponse,
                TransactionProfilePayload
            >({
                query: data => ({
                    method: "PATCH",
                    url: `/kyb/resubmit-txn-profile`,
                    data: { ...data },
                }),
                invalidatesTags: ["Business"],
            }),
            submitEntityAddress: build.mutation<
                BaseAPIResponse,
                EntityAddressPayload
            >({
                query: data => ({
                    method: "PATCH",
                    url: `/kyb/submit-entity-address`,
                    data: { ...data },
                }),
                invalidatesTags: ["Business"],
            }),
            resubmitEntityAddress: build.mutation<
                BaseAPIResponse,
                EntityAddressPayload
            >({
                query: data => ({
                    method: "PATCH",
                    url: `/kyb/resubmit-entity-address`,
                    data: { ...data },
                }),
                invalidatesTags: ["Business"],
            }),
            submitContactPersonInfo: build.mutation<
                BaseAPIResponse,
                ContactPersonInfoPayload
            >({
                query: data => ({
                    method: "PATCH",
                    url: `/kyb/submit-contact-person-info`,
                    data: { ...data },
                }),
                invalidatesTags: ["Business"],
            }),
            resubmitContactPersonInfo: build.mutation<
                BaseAPIResponse,
                ContactPersonInfoPayload
            >({
                query: data => ({
                    method: "PATCH",
                    url: `/kyb/resubmit-contact-person-info`,
                    data: { ...data },
                }),
                invalidatesTags: ["Business"],
            }),
        }),
    });

export const {
    useSubmitCompanyInfoMutation,
    useResubmitCompanyInfoMutation,
    useSubmitTransactionProfileMutation,
    useResubmitTransactionProfileMutation,
    useSubmitEntityAddressMutation,
    useResubmitEntityAddressMutation,
    useSubmitContactPersonInfoMutation,
    useResubmitContactPersonInfoMutation
} = kybAPISlice;
