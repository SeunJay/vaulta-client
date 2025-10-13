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

export type CurrencyStatus = "active" | "inactive";

export interface CurrencyDetails {
    code: string;
    countries: string[];
    default_inflow_provider: string;
    default_outflow_provider: string;
    has_minor: boolean;
    max_payout_amount: number;
    min_payout_amount: number;
    name: string;
    payment_methods: string[];
    sign: string;
    status: CurrencyStatus;
    supported_inflow_providers: string[];
    supported_outflow_providers: string[];
}

export interface FetchCurrencySettingsResponse extends BaseAPIResponse {
    data: Record<string, CurrencyDetails>;
}

interface Option {
    label: string;
    value: string;
}

export interface FormattedCurrencyDetails {
    label: string;
    value: string;
    name: string;
    sign: string;
    has_minor: boolean;
    max_payout_amount: number;
    min_payout_amount: number;
    payment_methods: string[];
    status: CurrencyStatus;
}

export interface FormattedCurrencySettingsResponse extends BaseAPIResponse {
    data: {
        currencyDetails: Record<string, FormattedCurrencyDetails>;
        currencies: Option[];
    };
}
