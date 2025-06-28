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
    BusinessDirectorsResponse,
    BusinessDocumentsResponse,
    EntityWithSharesResponse,
    FormattedBusinessDirector,
    FormattedBusinessDirectorsResponse,
    FormattedEntityWithSharesResponse,
    FormattedSingleEntityWithShares,
    FormattedSingleEntityWithSharesResponse,
    SingleDirectorResponse,
} from "@/types/business";
import { fetchFileFromUrl } from "@/lib/utils";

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
                    method: "POST",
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

            // Business info
            submitDirectorInfo: build.mutation<BaseAPIResponse, FormData>({
                query: data => {
                    return {
                        method: "POST",
                        url: `/kyb/submit-director-info`,
                        data,
                        headers: { "Content-Type": "multipart/form-data" },
                    };
                },
                invalidatesTags: ["Business"],
            }),
            resubmitDirectorInfo: build.mutation<BaseAPIResponse, FormData>({
                query: data => {
                    const directorId = data.get("directorId") as string;

                    return {
                        method: "PATCH",
                        url: `/kyb/resubmit-director-info/${directorId}`,
                        data,
                        headers: { "Content-Type": "multipart/form-data" },
                        formData: true,
                    };
                },
                invalidatesTags: ["Business"],
            }),
            deleteDirectorInfo: build.mutation<
                BaseAPIResponse,
                { director_id: string }
            >({
                query: data => ({
                    method: "DELETE",
                    url: `/kyb/director-info/${data.director_id}`,
                    data: { ...data },
                }),
                invalidatesTags: ["Business"],
            }),
            fetchAllDirectors: build.query<
                FormattedBusinessDirectorsResponse,
                null
            >({
                query: data => ({
                    method: "GET",
                    url: `/kyb/director-info`,
                }),
                providesTags: ["Business"],
                transformResponse: (response: BusinessDirectorsResponse) => {
                    const directors = response.data.directors.map(director => ({
                        id: director.id,
                        title: director.title,
                        business_id: director.business_id,
                        full_name: director.full_name,
                        first_name: director.first_name,
                        last_name: director.last_name,
                        middle_name: director.middle_name,
                        phone_number: director.phone_number,
                        gender: director.gender,
                        email: director.email,
                        date_of_birth: director.date_of_birth,
                        valid_id_type: director.valid_id_type,
                        valid_id_number: director.valid_id_number,
                        country_of_residence: director.country_of_residence,
                        citizenship: director.citizenship,
                        shares: director.shares_held,
                        bvn: director.bvn,
                        address: director.address,
                        state: director.state,
                        city: director.city,
                        postal_code: director.postal_code,
                        valid_id_url: director.valid_id_url,
                        proof_of_address_url: director.proof_of_address_url,
                        pep: director.pep ? "yes" : "no",
                        is_ubo: director.is_ubo,
                        status: director.status,
                        history: director.director_decision_history,
                    }));
                    return {
                        directors,
                        pageInfo: response.data.pageInfo,
                    };
                },
            }),
            fetchSingleDirector: build.query<
                FormattedBusinessDirector,
                { director_id: string }
            >({
                query: data => ({
                    method: "GET",
                    url: `/kyb/director-info/${data.director_id}`,
                    data: { ...data },
                }),
                providesTags: ["Business"],
                transformResponse: async (response: SingleDirectorResponse) => {
                    const data = response.data;
                    const valid_id_file = await fetchFileFromUrl(
                        data.valid_id_url,
                    );

                    const proof_of_address_file = await fetchFileFromUrl(
                        data.proof_of_address_url,
                    );

                    const director = {
                        id: data.id,
                        title: data.title,
                        business_id: data.business_id,
                        full_name: data.full_name,
                        first_name: data.first_name,
                        last_name: data.last_name,
                        middle_name: data.middle_name,
                        phone_number: data.phone_number,
                        gender: data.gender,
                        email: data.email,
                        date_of_birth: data.date_of_birth,
                        valid_id_type: data.valid_id_type,
                        valid_id_number: data.valid_id_number,
                        country_of_residence: data.country_of_residence,
                        citizenship: data.citizenship,
                        shares: data.shares_held,
                        bvn: data.bvn || "",
                        address: data.address,
                        state: data.state,
                        city: data.city,
                        postal_code: data.postal_code,
                        valid_id_url: data.valid_id_url,
                        valid_id_file,
                        proof_of_address_file,
                        proof_of_address_url: data.proof_of_address_url,
                        pep: data.pep ? "yes" : "no",
                        is_ubo: data.is_ubo,
                        status: data.status,
                        history: data.director_decision_history,
                    };

                    return director;
                },
            }),
            //Entity shares
            submitEntityWithShares: build.mutation<BaseAPIResponse, FormData>({
                query: data => {
                    return {
                        method: "POST",
                        url: `/kyb/submit-entity-with-shares`,
                        data,
                        headers: { "Content-Type": "multipart/form-data" },
                        formData: true,
                    };
                },
                invalidatesTags: ["Business"],
            }),
            resubmitEntityWithShares: build.mutation<BaseAPIResponse, FormData>(
                {
                    query: data => {
                        const entity_id = data.get("entity_id") as string;

                        return {
                            method: "PATCH",
                            url: `/kyb/resubmit-entity-with-shares/${entity_id}`,
                            data,
                            headers: { "Content-Type": "multipart/form-data" },
                            formData: true,
                        };
                    },
                    invalidatesTags: ["Business"],
                },
            ),
            deleteEntityWithShares: build.mutation<
                BaseAPIResponse,
                { entity_id: string }
            >({
                query: data => ({
                    method: "DELETE",
                    url: `/kyb/entities-with-shares/${data.entity_id}`,
                    data: { ...data },
                }),
                invalidatesTags: ["Business"],
            }),
            fetchAllEntitiesWithShares: build.query<
                FormattedEntityWithSharesResponse,
                null
            >({
                query: data => ({
                    method: "GET",
                    url: `/kyb/entity-with-shares`,
                }),
                providesTags: ["Business"],
                transformResponse: (response: EntityWithSharesResponse) => {
                    const entities = response.data.entities.map(entity => ({
                        ...entity,
                        history: entity.entity_decision_history,
                    }));
                    return {
                        entities,
                        pageInfo: response.data.pageInfo,
                    };
                },
            }),
            fetchSingleEntityWithShares: build.query<
                FormattedSingleEntityWithShares,
                { entity_id: string }
            >({
                query: data => ({
                    method: "GET",
                    url: `/kyb/entity-with-shares/${data.entity_id}`,
                }),
                providesTags: ["Business"],
                transformResponse: async (
                    response: FormattedSingleEntityWithSharesResponse,
                ) => {
                    const incorporation_certificate = (await fetchFileFromUrl(
                        response.data.incorporation_certificate_url,
                    )) as File;

                    const shareholding_details = (await fetchFileFromUrl(
                        response.data.shareholding_details_url,
                    )) as File;
                    const entities = response.data;
                    return {
                        ...entities,
                        incorporation_date: entities.incorporation_date,
                        incorporation_certificate,
                        shareholding_details,
                    };
                },
            }),

            // Upload docs
            uploadDocument: build.mutation<BaseAPIResponse, FormData>({
                query: data => {
                    return {
                        method: "POST",
                        url: `/kyb/upload-document`,
                        data,
                        headers: { "Content-Type": "multipart/form-data" },
                        formData: true,
                    };
                },
                invalidatesTags: ["Business"],
            }),
            fetchAllDocuments: build.query<BusinessDocumentsResponse, null>({
                query: data => ({
                    method: "GET",
                    url: `/kyb/documents`,
                }),
                providesTags: ["Business"],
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
    useSubmitDirectorInfoMutation,
    useResubmitDirectorInfoMutation,
    useDeleteDirectorInfoMutation,
    useFetchAllDirectorsQuery,
    useFetchSingleDirectorQuery,
    useSubmitEntityWithSharesMutation,
    useResubmitEntityWithSharesMutation,
    useDeleteEntityWithSharesMutation,
    useFetchAllEntitiesWithSharesQuery,
    useFetchSingleEntityWithSharesQuery,
    useFetchAllDocumentsQuery,
    useUploadDocumentMutation,
    useFetchBiometricsInfoQuery,
    useSendBiometricsVerificationMutation,
    useResendBiometricsVerificationMutation,
} = kybAPISlice;
