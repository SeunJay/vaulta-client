import { BaseAPIResponse } from "@/types";

export interface LatestExchangeRateParams {
    from_currency: string;
    to_currency: string;
}
export interface ExchangeRateAnalyticsParams extends LatestExchangeRateParams {
    days_interval: number;
}

export interface FetchLatestExchangeRateResponse extends BaseAPIResponse {
    data: {
        id: string;
        rate_currency: string;
        from_currency: string;
        to_currency: string;
        rate: number;
        created_at: string;
        rate_currency_has_minor: boolean;
        from_currency_has_minor: boolean;
        to_currency_has_minor: boolean;
    };
}

export interface ExchangeRateDataPoint {
    day: string;
    dayAbbrev: string;
    amount: number;
    time: string;
    has_minor: boolean;
}

export interface FetchExchangeRateResponse extends BaseAPIResponse {
    data: ExchangeRateDataPoint[];
    range: number[];
}
