// types/paymentTabs.ts
export enum CountryCode {
    USD = "USD",
    GBP = "GBP",
    NGN = "NGN",
    EUR = "EUR",
    ZAR = "ZAR",
    XAF = "XAF",
    XOF = "XOF",
    BF = "BF",
    CM = "CM",
}

export enum CurrencyCode {
    USD = "USD",
    GBP = "GBP",
    NGN = "NGN",
    ZAR = "ZAR",
    EUR = "EUR",
    USDT = "USDT",
    USDC = "USDC",
    XAF = "XAF",
    XOF = "XOF",
    BF = "BF",
}

export interface PaymentTabConditions {
    country?: CountryCode[];
    currency?: CurrencyCode[];
    excludePairs?: [CountryCode, CurrencyCode][];
}

export interface PaymentTabConfig {
    component: React.ComponentType<any>;
    props?: Record<string, any>;
    conditions?: PaymentTabConditions;
}
