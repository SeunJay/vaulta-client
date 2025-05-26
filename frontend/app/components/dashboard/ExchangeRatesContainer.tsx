import React, { useMemo, useState } from "react";
import CurrencyDropdown from "../form/input/CurrencySelect";
import { Skeleton } from "@/components/ui/skeleton";
import ExchangeRatesGraph, {
    ExchangeRateData,
} from "./_partial/ExchangeRatesGraph";
import { GBNGraphData, NGNGraphData, USDGraphData } from "./_partial";
import {
    useFetchExchangeRatesQuery,
    useFetchLatestExchangeRatesQuery,
} from "@/apiSlices/exchange-rates/exchangeRatesAPISlice";
import formatCash from "@/lib/formatCash";

const currencyAmtMap: Record<string, number> = {
    NGN: 1560.35,
    GBP: 0.024,
};

const currencyGraphMap: Record<string, ExchangeRateData[]> = {
    NGN: NGNGraphData,
    GBP: GBNGraphData,
    USD: USDGraphData,
};

const ExchangeRatesContainer = () => {
    const [referenceCurrencyCode, setReferenceCurrencyCode] = useState("USD");
    const [referenceAmt, setReferenceAmt] = useState(1);
    const [selectedCurrency, setSelectedCurrency] = useState("NGN");
    const [amount, setAmount] = useState(currencyAmtMap["NGN"]);

    const {
        data: latestExchangeRatesResponse,
        isFetching: latestRatesFetching,
    } = useFetchLatestExchangeRatesQuery({
        from_currency: "NGN",
        to_currency: "USD",
    });

    const latestRate = useMemo(() => {
        if (!latestExchangeRatesResponse || latestRatesFetching) {
            return 0;
        }
        return latestExchangeRatesResponse.data.rate / 100;
    }, [latestExchangeRatesResponse]);

    const { data: ratesAnalyticsResponse, isFetching: exchangeRatesFetching } =
        useFetchExchangeRatesQuery({
            from_currency: "NGN",
            to_currency: "USD",
            days_interval: 7,
        });

    const exchangeRates = useMemo(() => {
        if (!ratesAnalyticsResponse || exchangeRatesFetching) {
            return [];
        }
        return ratesAnalyticsResponse.data;
    }, [ratesAnalyticsResponse]);

    // console.log(exchangeRates);

    const handleReferenceCodeUpdate = (currencyCode: string) => {
        setReferenceCurrencyCode(currencyCode);
    };

    const handleCurrencyCodeUpdate = (currencyCode: string) => {
        setSelectedCurrency(currencyCode);
        setAmount(currencyAmtMap[currencyCode]);
    };

    const handleReferenceAmtChange = (amount: number) => {
        setReferenceAmt(amount);
    };

    return (
        <section className="w-full rounded-[12px] border border-[#E9EAEB] p-[15px] md:p-[18px] dark:border-[#373A41]">
            <div className="flex w-full flex-col gap-[20px]">
                <div className="flex items-center justify-between">
                    <div className="flex flex-col gap-1">
                        <h2 className="m-0 text-[14px] font-semibold text-[#181D27] dark:text-[#fff]">
                            Live Exchange Rate
                        </h2>
                        <p className="m-0 text-[12px] font-normal text-[#717680]">
                            Updated 2 mins ago
                        </p>
                    </div>

                    <p className="m-0 text-[14px] font-medium text-[#414651] dark:text-[#fff]">
                        Last 7 Days
                    </p>
                </div>

                <div className="flex w-full flex-col items-start justify-between gap-[12px] lg:flex-row lg:items-center">
                    {latestRatesFetching ? (
                        <Skeleton className="h-[40px] w-[200px]" />
                    ) : (
                        <h2 className="m-0 text-[20px] font-semibold text-[#181D27] dark:text-[#fff]">
                            1 {referenceCurrencyCode} ={" "}
                            {formatCash("", latestRate)} NGN
                        </h2>
                    )}

                    <div className="flex w-full flex-col items-center gap-[12px] md:flex-row lg:w-[415px]">
                        <CurrencyDropdown
                            className="w-full lg:w-[200px]"
                            selectedCurrency={referenceCurrencyCode}
                            amount={1}
                            handleCurrencyCodeChange={handleReferenceCodeUpdate}
                        />
                        <CurrencyDropdown
                            className="w-full lg:w-[200px]"
                            selectedCurrency={selectedCurrency}
                            amount={amount || 1}
                            handleCurrencyCodeChange={handleCurrencyCodeUpdate}
                        />
                    </div>
                </div>

                <ExchangeRatesGraph
                    graphData={exchangeRates}
                    isLoading={exchangeRatesFetching}
                />
            </div>
        </section>
    );
};

export default ExchangeRatesContainer;
