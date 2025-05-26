import {
    useFetchExchangeRatesQuery,
    useFetchLatestExchangeRatesQuery,
} from "@/apiSlices/exchange-rates/exchangeRatesAPISlice";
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
        return latestExchangeRatesResponse.data.rate / 100;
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
    };
};

export default useExchangeRates;
