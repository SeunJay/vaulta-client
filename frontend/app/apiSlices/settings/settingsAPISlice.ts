import { BaseAPIResponse } from "@/types";
import { apiService } from "../index";
import {
    ChangePasswordPayload,
    Complete2FASetupResponse,
    Initial2FASetupResponse,
} from "./settingsAPI.types";

export const settingsAPISlice = apiService
    .enhanceEndpoints({
        addTagTypes: ["Settings"],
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
                invalidatesTags: ["Settings"],
            }),
            initiate2FA: build.mutation<Initial2FASetupResponse, null>({
                query: data => ({
                    method: "POST",
                    url: "/settings/initiate-2fa",
                }),
                invalidatesTags: ["Settings"],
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
                invalidatesTags: ["Settings"],
            }),
        }),
    });

export const {
    useUpdatePasswordMutation,
    useInitiate2FAMutation,
    useComplete2FAMutation,
} = settingsAPISlice;
