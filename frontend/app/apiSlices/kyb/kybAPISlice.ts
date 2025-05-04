import { apiService } from "../index";
import { BaseAPIResponse } from "@/types";
import {
    BiometricsVerificationPayload,
    CompanyInfoPayload,
    ContactPersonInfoPayload,
    EntityAddressPayload,
    TransactionProfilePayload,
} from "./kybAPI.types";
import {
    BiometricsInfoResponse,
    BusinessDocumentsResponse,
} from "@/types/business";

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
                invalidatesTags: (result, error) => {
                    if (error) {
                        // Do not invalidate if there was an error
                        return [];
                    }
                    return ["Business"];
                },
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

            // Upload docs
            fetchAllDocuments: build.query<BusinessDocumentsResponse, null>({
                query: data => ({
                    method: "GET",
                    url: `/kyb/documents`,
                }),
                providesTags: ["Business"],
            }),
            // Bio Verification
            fetchBiometricsInfo: build.query<BiometricsInfoResponse, null>({
                query: data => ({
                    method: "GET",
                    url: `/kyb/biometrics-info`,
                }),
                providesTags: ["Business"],
            }),

            sendBiometricsVerification: build.mutation<
                BaseAPIResponse,
                BiometricsVerificationPayload
            >({
                query: data => ({
                    method: "PATCH",
                    url: `/kyb/biometrics-verification`,
                    data: { ...data },
                }),
                invalidatesTags: ["Business"],
            }),
            resendBiometricsVerification: build.mutation<
                BaseAPIResponse,
                BiometricsVerificationPayload
            >({
                query: data => ({
                    method: "PATCH",
                    url: `/kyb/resend-biometrics-verification`,
                    data: { ...data },
                }),
                invalidatesTags: ["Business"],
            }),

            // Upload docs
            uploadDocument: build.mutation<BaseAPIResponse, FormData>({
                query: data => {
                    return {
                        method: "PATCH",
                        url: `/kyb/upload-document`,
                        data,
                        headers: { "Content-Type": "multipart/form-data" },
                        formData: true,
                    };
                },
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
    useResubmitContactPersonInfoMutation,
    useFetchAllDocumentsQuery,
    useUploadDocumentMutation,
    useFetchBiometricsInfoQuery,
    useSendBiometricsVerificationMutation,
    useResendBiometricsVerificationMutation,
} = kybAPISlice;
