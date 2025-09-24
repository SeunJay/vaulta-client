import {
    useFetchExchangeRatesQuery,
    useFetchLatestExchangeRatesQuery,
} from "@/apiSlices/exchange-rates/exchangeRatesAPISlice";
import { getRelativeTime } from "@/lib/utils";
import { useMemo } from "react";

interface ExchangeRateParams {
    from_currency: string;
    to_currency: string;
}

const useExchangeRates = ({
    from_currency,
    to_currency,
}: ExchangeRateParams) => {
    const shouldSkip = !from_currency || !to_currency;

    const {
        data: latestExchangeRatesResponse,
        isFetching: latestRatesFetching,
    } = useFetchLatestExchangeRatesQuery(
        {
            from_currency,
            to_currency,
        },
        { skip: shouldSkip },
    );

    const { data: ratesAnalyticsResponse, isFetching: exchangeRatesFetching } =
        useFetchExchangeRatesQuery(
            {
                from_currency,
                to_currency,
                days_interval: 7,
            },
            { skip: shouldSkip },
        );

    const latestRate = useMemo(() => {
        if (!latestExchangeRatesResponse || latestRatesFetching) {
            return 0;
        }
        if (!latestExchangeRatesResponse.data) return 1;

        const exchangeRate = latestExchangeRatesResponse.data.rate;
        let amount = 1;

        const rateCurrency = latestExchangeRatesResponse.data.rate_currency;
        const rateMinorStatus =
            latestExchangeRatesResponse.data.rate_currency_has_minor;
        const fromCurrency = latestExchangeRatesResponse.data.from_currency;
        const toCurrency = latestExchangeRatesResponse.data.to_currency;

        // if (rateCurrency === fromCurrency) {
        //     amount = 100 / exchangeRate;
        // }

        // if (rateCurrency === toCurrency) {
        //     amount = rateMinorStatus ? exchangeRate / 100 : exchangeRate;
        // }
        amount = rateMinorStatus ? exchangeRate / 100 : exchangeRate;

        return amount;
    }, [latestExchangeRatesResponse]);

    const relativeTime = useMemo(() => {
        if (!latestExchangeRatesResponse || latestRatesFetching) {
            return "";
        }
        return latestExchangeRatesResponse.data?.created_at
            ? getRelativeTime(latestExchangeRatesResponse.data.created_at)
            : "";
    }, [latestExchangeRatesResponse]);

    const exchangeRates = useMemo(() => {
        if (!ratesAnalyticsResponse || exchangeRatesFetching) {
            return [];
        }
        return ratesAnalyticsResponse.data;
    }, [ratesAnalyticsResponse]);

    const ratesRange = useMemo(() => {
        if (!ratesAnalyticsResponse || exchangeRatesFetching) {
            return [];
        }
        return ratesAnalyticsResponse.range;
    }, [ratesAnalyticsResponse]);

    return {
        latestRate,
        exchangeRates,
        isFetching: latestRatesFetching || exchangeRatesFetching,
        relativeTime,
        ratesRange,
        rate_currency: latestExchangeRatesResponse?.data?.rate_currency || "",
        to_currency: latestExchangeRatesResponse?.data?.to_currency || "",
    };
};

export default useExchangeRates;
