import { apiService } from "../index";
import { BaseAPIResponse } from "@/types";
import {
    ExchangeRateAnalyticsParams,
    LatestExchangeRateParams,
} from "./exchangeRatesAPI.types";

export const exchangeRatesAPISlice = apiService
    .enhanceEndpoints({
        addTagTypes: ["ExchangeRates"],
    })
    .injectEndpoints({
        endpoints: build => ({
            fetchExchangeRates: build.query<
                BaseAPIResponse,
                ExchangeRateAnalyticsParams
            >({
                query: ({ from_currency, to_currency, days_interval }) => ({
                    method: "GET",
                    url: "/exchange-rates/analytics",
                }),
                providesTags: ["ExchangeRates"],
            }),
            fetchLatestExchangeRates: build.query<
                BaseAPIResponse,
                LatestExchangeRateParams
            >({
                query: ({ from_currency, to_currency }) => ({
                    method: "GET",
                    url: "/exchange-rates/latest",
                }),
                providesTags: ["ExchangeRates"],
            }),
        }),
    });

export const { useFetchExchangeRatesQuery, useFetchLatestExchangeRatesQuery } =
    exchangeRatesAPISlice;
