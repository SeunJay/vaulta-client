import React, { useMemo, useState } from "react";
import CurrencyDropdown from "../form/input/CurrencySelect";
import { Skeleton } from "@/components/ui/skeleton";
import ExchangeRatesGraph from "./_partial/ExchangeRatesGraph";

import formatCash from "@/lib/formatCash";
import useExchangeRates from "@/hooks/dashboard/useExchangeRates";

const ExchangeRatesContainer = () => {
    const [referenceCurrencyCode, setReferenceCurrencyCode] = useState("USDT");
    const [selectedCurrency, setSelectedCurrency] = useState("NGN");
    const [fromAmount, setFromAmount] = useState(1);
    const [toAmount, setToAmount] = useState(1);

    const {
        isFetching,
        latestRate,
        exchangeRates,
        relativeTime,
        ratesRange,
        rate_currency,
    } = useExchangeRates({
        from_currency: referenceCurrencyCode,
        to_currency: selectedCurrency,
    });

    const handleReferenceCodeUpdate = (currencyCode: string) => {
        setReferenceCurrencyCode(currencyCode);
    };

    const handleCurrencyCodeUpdate = (currencyCode: string) => {
        setSelectedCurrency(currencyCode);
    };

    const formattedRateText = useMemo(() => {
        if (!latestRate || latestRate === 0) return "";

        const exchangeRateText =
            selectedCurrency === rate_currency
                ? `1 ${referenceCurrencyCode} = ${formatCash("", latestRate)} ${selectedCurrency}`
                : `${formatCash("", latestRate)} ${referenceCurrencyCode} = 1 ${selectedCurrency}`;

        return exchangeRateText;
    }, [latestRate, referenceCurrencyCode, selectedCurrency]);

    useMemo(() => {
        if (!latestRate || latestRate === 0) return "";

        if (referenceCurrencyCode === selectedCurrency) {
            setToAmount(1);
            setFromAmount(1);
            return;
        }

        if (selectedCurrency === rate_currency) {
            setToAmount(latestRate);
        } else {
            setFromAmount(latestRate);
        }
    }, [latestRate, referenceCurrencyCode, selectedCurrency]);

    return (
        <section className="w-full rounded-[12px] border border-[#E9EAEB] p-[15px] md:p-[18px] dark:border-[#22262F] dark:bg-[#0C0E12]">
            <div className="flex w-full flex-col gap-[20px]">
                <div className="flex items-center justify-between">
                    <div className="flex flex-col gap-1">
                        <h2 className="m-0 text-[14px] font-semibold text-[#181D27] dark:text-[#fff]">
                            Live Exchange Rate
                        </h2>
                        <p className="m-0 text-[12px] font-normal text-[#717680]">
                            Updated {relativeTime}
                        </p>
                    </div>

                    <p className="m-0 text-[14px] font-medium text-[#414651] dark:text-[#fff]">
                        Last 7 Days
                    </p>
                </div>

                <div className="flex w-full flex-col items-start justify-between gap-[12px] lg:flex-row lg:items-center">
                    {isFetching ? (
                        <Skeleton className="h-[40px] w-[200px]" />
                    ) : (
                        <h2 className="m-0 text-[20px] font-semibold text-[#181D27] dark:text-[#fff]">
                            {formattedRateText}
                        </h2>
                    )}

                    <div className="flex w-full flex-col items-center gap-[12px] md:flex-row lg:w-[415px]">
                        <CurrencyDropdown
                            className="w-full lg:w-[200px]"
                            selectedCurrency={referenceCurrencyCode}
                            amount={fromAmount}
                            handleCurrencyCodeChange={handleReferenceCodeUpdate}
                        />
                        <CurrencyDropdown
                            className="w-full lg:w-[200px]"
                            selectedCurrency={selectedCurrency}
                            amount={toAmount}
                            handleCurrencyCodeChange={handleCurrencyCodeUpdate}
                        />
                    </div>
                </div>

                <ExchangeRatesGraph
                    graphData={exchangeRates}
                    isLoading={isFetching}
                    ratesRange={ratesRange}
                />
            </div>
        </section>
    );
};

export default ExchangeRatesContainer;
