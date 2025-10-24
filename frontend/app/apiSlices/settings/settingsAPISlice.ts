import { BaseAPIResponse } from "@/types";
import { apiService } from "../index";
import {
    ChangePasswordPayload,
    Complete2FASetupResponse,
    FetchCurrencySettingsResponse,
    FormattedCurrencyDetails,
    FormattedCurrencySettingsResponse,
    GenerateAPIKeyResponse,
    Initial2FASetupResponse,
} from "./settingsAPI.types";

export const settingsAPISlice = apiService
    .enhanceEndpoints({
        addTagTypes: ["Users"],
    })
    .injectEndpoints({
        endpoints: build => ({
            updatePassword: build.mutation<
                BaseAPIResponse,
                ChangePasswordPayload
            >({
                query: data => ({
                    method: "PATCH",
                    url: "/settings/change-password",
                    data: { ...data },
                }),
                invalidatesTags: ["Users"],
            }),
            initiate2FA: build.mutation<Initial2FASetupResponse, null>({
                query: data => ({
                    method: "POST",
                    url: "/settings/initiate-2fa",
                }),
                invalidatesTags: ["Users"],
            }),
            complete2FA: build.mutation<
                Complete2FASetupResponse,
                { code: string }
            >({
                query: data => ({
                    method: "POST",
                    url: "/settings/complete-2fa",
                    data: { ...data },
                }),
                invalidatesTags: ["Users"],
            }),
            initiateReset2FA: build.mutation<BaseAPIResponse, null>({
                query: data => ({
                    method: "POST",
                    url: "/settings/reset-2fa/initiate",
                }),
                invalidatesTags: ["Users"],
            }),

            reset2FA: build.mutation<
                BaseAPIResponse,
                { recovery_codes: string[]; token: string }
            >({
                query: data => ({
                    method: "POST",
                    url: "/settings/reset-2fa/complete",
                    data: { ...data },
                }),
                invalidatesTags: ["Users"],
            }),
            generateAPIKey: build.mutation<
                GenerateAPIKeyResponse,
                { code: string }
            >({
                query: data => ({
                    method: "POST",
                    url: "/settings/api-key",
                    data: { ...data },
                }),
                invalidatesTags: ["Users"],
            }),
            fetchCurrencySettings: build.query<
                FormattedCurrencySettingsResponse,
                null
            >({
                query: () => {
                    return {
                        url: `/settings/currency`,
                        method: "GET",
                    };
                },
                transformResponse: (
                    response: FetchCurrencySettingsResponse,
                ) => {
                    const currencyDetails = response.data;
                    const formattedCurrencyDetails = Object.entries(
                        currencyDetails ?? {},
                    ).reduce(
                        (acc, [key, value]) => {
                            if (value.status) {
                                const formattedDetails: FormattedCurrencyDetails =
                                    {
                                        label: value.code,
                                        value: value.code,
                                        name: value.name,
                                        sign: value.sign,
                                        has_minor: value.has_minor,
                                        countries: value.countries,
                                        transactions: value.transactions,
                                        payment_methods: value.payment_methods,
                                        status: value.status,
                                    };

                                acc[key] = formattedDetails;
                            }
                            return acc;
                        },
                        {} as Record<string, FormattedCurrencyDetails>,
                    );

                    return {
                        message: response.message,
                        status: response.status,
                        data: {
                            currencyDetails: formattedCurrencyDetails,
                            currencies: Object.values(
                                formattedCurrencyDetails,
                            ).map(currency => ({
                                label: currency.label,
                                value: currency.value,
                            })),
                        },
                    };
                },
            }),
        }),
    });

export const {
    useUpdatePasswordMutation,
    useInitiate2FAMutation,
    useComplete2FAMutation,
    useInitiateReset2FAMutation,
    useReset2FAMutation,
    useGenerateAPIKeyMutation,
    useFetchCurrencySettingsQuery,
} = settingsAPISlice;
