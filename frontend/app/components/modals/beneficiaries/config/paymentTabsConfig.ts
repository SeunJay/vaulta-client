// config/paymentTabsConfig.ts

import ACHSwiftTabs from "../_partial/ACHSwiftTabs";
import LocalSwiftTabs from "../_partial/LocalSwiftTabs";
import NGNTab from "../_partial/NGNTab";
import SwiftTab from "../_partial/SwiftTab";
import XAFTabs from "../_partial/XAFTabs";
import XOFTabs from "../_partial/XOFTabs";
import ZARTab from "../_partial/ZARTab";
import {
    CountryCode,
    CurrencyCode,
    PaymentTabConfig,
} from "../types/payment-tabs";

export const paymentTabsConfig: PaymentTabConfig[] = [
    {
        component: ACHSwiftTabs,
        conditions: {
            country: [CountryCode.USD],
            currency: [CurrencyCode.USD],
        },
    },
    {
        component: LocalSwiftTabs,
        conditions: {
            country: [CountryCode.GBP],
            currency: [CurrencyCode.USD, CurrencyCode.EUR],
        },
        props: { tabToHide: "faster-payment" },
    },
    {
        component: LocalSwiftTabs,
        conditions: {
            country: [CountryCode.GBP],
            currency: [CurrencyCode.GBP],
        },
    },
    {
        component: NGNTab,
        conditions: {
            country: [CountryCode.NGN],
            currency: [CurrencyCode.NGN],
        },
    },
    {
        component: ZARTab,
        conditions: {
            country: [CountryCode.ZAR],
            currency: [CurrencyCode.ZAR],
        },
    },
    {
        component: XOFTabs,
        conditions: {
            country: [CountryCode.XOF],
            currency: [CurrencyCode.XOF],
        },
    },
    {
        component: XOFTabs,
        conditions: {
            country: [CountryCode.BF],
            currency: [CurrencyCode.XOF],
        },
    },
    {
        component: XAFTabs,
        conditions: {
            country: [CountryCode.XAF],
            currency: [CurrencyCode.XAF],
        },
    },
    {
        // Fallback rule for everything else
        component: SwiftTab,
        conditions: {},
    },
];
