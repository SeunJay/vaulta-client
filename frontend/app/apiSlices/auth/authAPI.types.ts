import { BaseAPIResponse } from "@/types";

export interface SignUpPayload {
    business_name: string;
    business_type: string;
    country: string;
    email: string;
    first_name: string;
    last_name: string;
    other_business_type?: string;
    phone_number: string;
    website: string;
}

export interface LoginPayload {
    email: string;
    password: string;
}

export interface AcceptInvitePayload {
    first_name: string;
    last_name: string;
    password: string;
}

export interface ChangePasswordPayload {
    new_password: string;
    old_password: string;
}

export interface ConfirmEmailPayload {
    email: string;
    token: string;
}

export interface ResetPasswordPayload {
    email: string;
    password: string;
    token: string;
}

export interface LoggedInUserResponse extends BaseAPIResponse {
    data: any;
}
