import { BaseAPIResponse } from "@/types";
import { apiService } from "../index";
import { ChangePasswordPayload } from "./settingsAPI.types";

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
        }),
    });

export const { useUpdatePasswordMutation } = settingsAPISlice;
