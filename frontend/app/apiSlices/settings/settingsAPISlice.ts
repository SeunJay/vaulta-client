import { BaseAPIResponse } from "@/types";
import { apiService } from "../index";
import {
    ChangePasswordPayload,
    Complete2FASetupResponse,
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
        }),
    });

export const {
    useUpdatePasswordMutation,
    useInitiate2FAMutation,
    useComplete2FAMutation,
    useInitiateReset2FAMutation,
    useReset2FAMutation,
} = settingsAPISlice;
