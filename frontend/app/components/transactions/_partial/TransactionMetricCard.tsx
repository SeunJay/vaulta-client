import React from "react";

interface TransactionMetricCardProps {
    icon: React.ReactNode;
    title: string;
    value: string;
}

const TransactionMetricCard: React.FC<TransactionMetricCardProps> = React.memo(({ title, value, icon }) => {
    return (
        <section className="flex h-[46px] w-full items-center gap-[12px]">
            <div className="flex h-[40px] w-[40px] items-center justify-center rounded-full border bg-white dark:bg-black shadow-md">
                {icon}
            </div>

            <div className="flex flex-col gap-[4px]">
                <span className="text-[12px] font-normal text-[#717680]">
                    {title}
                </span>
                <span className="text-[16px] font-semibold text-[#181D27] dark:text-white">
                    {value}
                </span>
            </div>
        </section>
    );
});

TransactionMetricCard.displayName = 'TransactionMetricCard';

export default TransactionMetricCard;
