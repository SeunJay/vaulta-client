import React from "react";

interface Props {
    heading: string;
    children: React.ReactNode;
}

const InfoSummaryCard = ({ heading, children }: Props) => {
    return (
        <div className="flex h-auto w-full flex-col">
            <div className="flex h-[40px] w-full items-center gap-[8px] rounded-[8px] rounded-br-none rounded-bl-none border-0 bg-[#FAFAFA] px-[12px] py-[10px] dark:border dark:border-[#45464b] dark:bg-[#0C0E12]">
                <h2 className="text-[14px] font-medium text-[#181D27] dark:text-white">
                    {heading}
                </h2>
            </div>

            <div className="flex flex-col gap-[13px] rounded-[8px] rounded-tl-none rounded-tr-none border border-t-0 border-[#E9EAEB] px-[12px] pt-[16px] pb-[12px] dark:border-[#45464b]">
                {children}
            </div>
        </div>
    );
};

export default InfoSummaryCard;
