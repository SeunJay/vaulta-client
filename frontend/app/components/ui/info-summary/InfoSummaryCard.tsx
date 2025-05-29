import React from "react";

interface Props {
    heading: string;
    children: React.ReactNode;
}

const InfoSummaryCard = ({ heading, children }: Props) => {
    return (
        <div className="flex h-auto w-full flex-col">
            <div className="flex h-[40px] w-full items-center gap-[8px] rounded-[8px] rounded-br-none rounded-bl-none bg-[#FAFAFA] px-[12px] py-[10px]">
                <h2 className="text-[14px] font-medium text-[#181D27] dark:text-white">
                    {heading}
                </h2>
            </div>

            <div className="flex flex-col gap-[13px] rounded-[8px] rounded-tl-none rounded-tr-none border border-t-0 border-[#E9EAEB] px-[12px] pt-[16px] pb-[12px]">
                {children}
            </div>
        </div>
    );
};

export default InfoSummaryCard;
