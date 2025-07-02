import React from "react";
import { Skeleton } from "../../ui/skeleton";
import { useFetchTransactionsAnalyticsQuery } from "@/apiSlices/transactions/transactionsAPISlice";
import VerticalSeparator from "@/components/svg_components/VerticalSeparator";
import { getDashboardData } from "@/redux/dashboard/dashboardSlice";
import { useAppSelector } from "@/redux/hook";

interface AnalyticsCardProps {
    label: string;
    value: string;
}

const AnalyticsCard = ({ label, value }: AnalyticsCardProps) => {
    return (
        <div className="flex h-auto w-full flex-col gap-[4px] md:h-[42px] md:w-[205px]">
            <h2 className="m-0 text-[14px] leading-[18px] text-[#717680]">
                {label}
            </h2>
            <p className="m-0 text-[14px] leading-[18px] font-semibold text-[#181D27] dark:text-white">
                {value}
            </p>
        </div>
    );
};

const DetailsAnalytics = () => {
    const { activeAccount } = useAppSelector(getDashboardData);
    const { id } = activeAccount;
    const { data, isFetching } = useFetchTransactionsAnalyticsQuery({
        filter: {
            source_id: id,
        },
    });

    return (
        <section className="no-scrollbar overflow-x-auto">
            {isFetching && data === undefined ? (
                <Skeleton className="h-[60px] w-full" />
            ) : (
                <div className="flex w-[750px] items-center gap-[32px] px-0 py-[16px] 2xl:w-full">
                    <AnalyticsCard
                        label="Total value of Inflows"
                        value={data?.data.total_inflows || ""}
                    />
                    <VerticalSeparator fillColor="#E2E4E9" />
                    <AnalyticsCard
                        label="Total value of Outflows"
                        value={data?.data.total_outflows || ""}
                    />
                    <VerticalSeparator fillColor="#E2E4E9" />
                    <AnalyticsCard
                        label="Total number of Transactions"
                        value={data?.data.number_of_transactions || ""}
                    />
                </div>
            )}
        </section>
    );
};

export default DetailsAnalytics;
