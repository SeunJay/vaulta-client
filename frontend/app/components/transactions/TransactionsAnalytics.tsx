"use client";
import React from "react";
import TransactionMetricCard from "./_partial/TransactionMetricCard";
import DownExpenseIcon from "../svg_components/DownExpenseIcon";
import UpExpenseIcon from "../svg_components/UpExpenseIcon";
import MoneyExchangeIcon from "../svg_components/MoneyExchangeIcon";
import CashLineIcon from "../svg_components/CashLineIcon";
import { useFetchTransactionsAnalyticsQuery } from "@/apiSlices/transactions/transactionsAPISlice";
import { Skeleton } from "../ui/skeleton";

const TransactionsAnalytics = () => {
    const { data, isFetching } = useFetchTransactionsAnalyticsQuery({});
    return (
        <>
            {isFetching && data === undefined ? (
                <Skeleton className="h-[76px] w-full" />
            ) : (
                <div className="no-scrollbar overflow-x-auto rounded-[16px] border border-[#E6E9EF] bg-[#FAFAFA] dark:bg-[#0C0E12] p-[16px] md:w-full dark:border-[#373A41]">
                    <div className="flex w-[1200px] items-center gap-[32px] 2xl:w-full">
                        <TransactionMetricCard
                            title="Total value of Inflows"
                            value={data?.data.total_inflows || ""}
                            icon={<DownExpenseIcon />}
                        />
                        <div className="h-[40px] w-[1px] bg-[#E2E4E9] dark:bg-[#373A41]"></div>
                        <TransactionMetricCard
                            title="Total value of Outflows"
                            value={data?.data.total_outflows || ""}
                            icon={<UpExpenseIcon />}
                        />
                        <div className="h-[40px] w-[1px] bg-[#E2E4E9] dark:bg-[#373A41]"></div>
                        <TransactionMetricCard
                            title="Total number of Transactions"
                            value={data?.data.number_of_transactions || ""}
                            icon={<MoneyExchangeIcon />}
                        />
                        <div className="h-[40px] w-[1px] bg-[#E2E4E9] dark:bg-[#373A41]"></div>

                        <TransactionMetricCard
                            title="Total Value of Fees"
                            value={data?.data.total_fees || ""}
                            icon={<CashLineIcon />}
                        />
                    </div>
                </div>
            )}
        </>
    );
};

export default TransactionsAnalytics;
