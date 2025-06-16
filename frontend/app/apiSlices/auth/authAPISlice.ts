import { apiService } from "../index";
import { BaseAPIResponse } from "@/types";
import {
    AuthUserResponse,
    ChangePasswordPayload,
    ConfirmEmailPayload,
    LoggedInUserResponse,
    LoginPayload,
    SignUpPayload,
} from "./authAPI.types";

export const authAPISlice = apiService
    .enhanceEndpoints({
        addTagTypes: ["Users"],
    })
    .injectEndpoints({
        endpoints: build => ({
            signUp: build.mutation<BaseAPIResponse, SignUpPayload>({
                query: data => ({
                    method: "POST",
                    url: "/auth/business-sign-up",
                    data: { ...data },
                }),
                invalidatesTags: ["Users"],
            }),
            login: build.mutation<LoggedInUserResponse, LoginPayload>({
                query: data => ({
                    method: "POST",
                    url: "/auth/login",
                    data: { ...data },
                }),
                // invalidatesTags: (result, error) => {
                //     if (error) {
                //         // Do not invalidate if there was an error
                //         return [];
                //     }
                //     return ["Users"];
                // },
                invalidatesTags: ["Users"],
            }),
            logout: build.mutation<BaseAPIResponse, null>({
                query: data => ({
                    method: "POST",
                    url: "/auth/logout",
                }),
                invalidatesTags: ["Users"],
            }),
            changePassword: build.mutation<
                BaseAPIResponse,
                ChangePasswordPayload
            >({
                query: data => ({
                    method: "PATCH",
                    url: "/auth/change-password",
                    data: { ...data },
                }),
                invalidatesTags: ["Users"],
            }),
            confirmEmail: build.mutation<BaseAPIResponse, ConfirmEmailPayload>({
                query: data => ({
                    method: "PATCH",
                    url: "/auth/confirm-email",
                    data: { ...data },
                }),
                invalidatesTags: ["Users"],
            }),
            resetPassword: build.mutation<BaseAPIResponse, ConfirmEmailPayload>(
                {
                    query: data => ({
                        method: "PUT",
                        url: "/auth/reset-password",
                        data: { ...data },
                    }),
                    invalidatesTags: ["Users"],
                },
            ),
            sendResetPasswordToken: build.mutation<
                BaseAPIResponse,
                { email: string }
            >({
                query: data => ({
                    method: "PATCH",
                    url: "/auth/reset-password",
                    data: { ...data },
                }),
                invalidatesTags: ["Users"],
            }),
            fetchAuthUser: build.query<AuthUserResponse, null>({
                query: () => ({
                    method: "GET",
                    url: "/auth/self",
                }),
                providesTags: ["Users"],
            }),
            resendConfirmationEmail: build.mutation<
                BaseAPIResponse,
                { email: string }
            >({
                query: data => ({
                    method: "PATCH",
                    url: "/auth/resend-confirmation-email",
                    data: { ...data },
                }),
                invalidatesTags: ["Users"],
            }),
            inviteCollaborator: build.mutation<
                BaseAPIResponse,
                { email: string }
            >({
                query: data => ({
                    method: "POST",
                    url: "/auth/invite-collaborator",
                    data: { ...data },
                }),
                invalidatesTags: ["Users"],
            }),
            inviteUser: build.mutation<
                BaseAPIResponse,
                { email: string; role_slug: string }
            >({
                query: data => ({
                    method: "POST",
                    url: "/auth/invite-user",
                    data: { ...data },
                }),
                invalidatesTags: ["Users"],
            }),
            acceptInvite: build.mutation<
                BaseAPIResponse,
                { first_name: string; last_name: string; password: string }
            >({
                query: data => ({
                    method: "PATCH",
                    url: "/auth/accept-invite",
                    data: { ...data },
                }),
                invalidatesTags: ["Users"],
            }),
        }),
    });

export const {
    useSignUpMutation,
    useLoginMutation,
    useLogoutMutation,
    useChangePasswordMutation,
    useConfirmEmailMutation,
    useResetPasswordMutation,
    useSendResetPasswordTokenMutation,
    useResendConfirmationEmailMutation,
    useInviteCollaboratorMutation,
    useInviteUserMutation,
    useAcceptInviteMutation,
    useFetchAuthUserQuery,
} = authAPISlice;
