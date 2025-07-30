import { apiService } from "../index";
import { BaseAPIResponse } from "@/types";
import {
    ExchangeRateAnalyticsParams,
    FetchExchangeRateResponse,
    FetchLatestExchangeRateResponse,
    LatestExchangeRateParams,
} from "./exchangeRatesAPI.types";
import { averageAmountsByDay } from "@/lib/utils";

export const exchangeRatesAPISlice = apiService
    .enhanceEndpoints({
        addTagTypes: ["ExchangeRates"],
    })
    .injectEndpoints({
        endpoints: build => ({
            fetchExchangeRates: build.query<
                FetchExchangeRateResponse,
                ExchangeRateAnalyticsParams
            >({
                query: ({ from_currency, to_currency, days_interval }) => ({
                    method: "GET",
                    url: `/exchange-rates/analytics/${from_currency}/${to_currency}/${days_interval}`,
                }),
                providesTags: ["ExchangeRates"],
                transformResponse: (response: FetchExchangeRateResponse) => {
                    const dataPoints = response.data
                        ? response.data.map(point => ({
                              ...point,
                              day: point.day.slice(0, 3),
                              dayAbbrev: point.day.slice(0, 3),
                              amount: point.has_minor
                                  ? point.amount / 100
                                  : point.amount,
                          }))
                        : [];

                    const values = averageAmountsByDay(dataPoints).map(
                        point => point.amount,
                    );

                    const max = Math.max(...values);
                    const min = Math.min(...values);

                    return {
                        ...response,
                        data: averageAmountsByDay(dataPoints),
                        range: [min, max],
                    };
                },
            }),
            fetchLatestExchangeRates: build.query<
                FetchLatestExchangeRateResponse,
                LatestExchangeRateParams
            >({
                query: ({ from_currency, to_currency }) => ({
                    method: "GET",
                    url: `/exchange-rates/latest/${from_currency}/${to_currency}`,
                }),
                providesTags: ["ExchangeRates"],
            }),
        }),
    });

export const { useFetchExchangeRatesQuery, useFetchLatestExchangeRatesQuery } =
    exchangeRatesAPISlice;
