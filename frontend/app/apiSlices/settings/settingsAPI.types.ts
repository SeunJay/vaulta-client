import { BaseAPIResponse } from "@/types";

export interface ChangePasswordPayload {
    old_password: string;
    new_password: string;
}

export interface Initial2FASetupResponse extends BaseAPIResponse {
    data: {
        qr_code: string;
    };
}

export interface Complete2FASetupResponse extends BaseAPIResponse {
    data: {
        recovery_codes: string[];
    };
}
