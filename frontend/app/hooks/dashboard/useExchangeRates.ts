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
    const {
        data: latestExchangeRatesResponse,
        isFetching: latestRatesFetching,
    } = useFetchLatestExchangeRatesQuery({
        from_currency,
        to_currency,
    });

    const { data: ratesAnalyticsResponse, isFetching: exchangeRatesFetching } =
        useFetchExchangeRatesQuery({
            from_currency,
            to_currency,
            days_interval: 7,
        });

    const latestRate = useMemo(() => {
        if (!latestExchangeRatesResponse || latestRatesFetching) {
            return 0;
        }
        if (!latestExchangeRatesResponse.data) return 1;

        const isSameCurrency =
            from_currency === latestExchangeRatesResponse.data.rate_currency;

        return isSameCurrency
            ? latestExchangeRatesResponse.data?.rate / 100
            : latestExchangeRatesResponse.data?.rate / 100;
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

    return {
        latestRate,
        exchangeRates,
        isFetching: latestRatesFetching || exchangeRatesFetching,
        relativeTime,
    };
};

export default useExchangeRates;
