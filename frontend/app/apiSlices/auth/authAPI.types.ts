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

export interface AcceptInvitationPayload {
    first_name: string;
    last_name: string;
    password: string;
    stateToken: string;
}

export interface AuthUser {
    id: string;
    business_id: string;
    first_name: string;
    last_name: string;
    role: string;
    pin_exists: boolean;
    password_changed: boolean;
    email: string;
    status: string;
    business_status: string;
    created_at: string;
    updated_at: string;
}

export interface LoggedInUserResponse extends BaseAPIResponse {
    data: {
        access_token: string;
        refresh_token: string;
        user: AuthUser;
    };
}

export interface AuthUserResponse extends BaseAPIResponse {
    data: {
        id: string;
        business_id: string;
        first_name: string;
        last_name: string;
        role: string;
        pin_exists: boolean;
        password_changed: boolean;
        is_two_fa_setup: boolean;
        email: string;
        status: string;
        created_at: string;
        updated_at: string;
    };
}
