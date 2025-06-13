import React from "react";
import TransactionMetricCard from "./_partial/TransactionMetricCard";
import DownExpenseIcon from "../svg_components/DownExpenseIcon";
import UpExpenseIcon from "../svg_components/UpExpenseIcon";
import MoneyExchangeIcon from "../svg_components/MoneyExchangeIcon";
import CashLineIcon from "../svg_components/CashLineIcon";

const TransactionsAnalytics = () => {
    return (
        <div className="no-scrollbar w-[1200px] overflow-x-auto rounded-[16px] border border-[#E6E9EF] bg-[#FAFAFA] p-[16px] md:w-full dark:border-[#373A41]">
            <div className="flex w-full items-center gap-[32px]">
                <TransactionMetricCard
                    title="Total value of Inflows"
                    value="₦500,210,000.35"
                    icon={<DownExpenseIcon />}
                />
                <div className="h-[40px] w-[1px] bg-[#E2E4E9] dark:bg-[#373A41]"></div>
                <TransactionMetricCard
                    title="Total value of Outflows"
                    value="₦500,210,000.35"
                    icon={<UpExpenseIcon />}
                />
                <div className="h-[40px] w-[1px] bg-[#E2E4E9] dark:bg-[#373A41]"></div>
                <TransactionMetricCard
                    title="Total number of Transactions"
                    value="140"
                    icon={<MoneyExchangeIcon />}
                />
                <div className="h-[40px] w-[1px] bg-[#E2E4E9] dark:bg-[#373A41]"></div>

                <TransactionMetricCard
                    title="Total Value of Fees"
                    value="₦210,050.35"
                    icon={<CashLineIcon />}
                />
            </div>
        </div>
    );
};

export default TransactionsAnalytics;
