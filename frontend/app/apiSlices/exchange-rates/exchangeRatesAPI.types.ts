export interface LatestExchangeRateParams {
    from_currency: string;
    to_currency: string;
}
export interface ExchangeRateAnalyticsParams extends LatestExchangeRateParams {
    days_interval: number;
}
