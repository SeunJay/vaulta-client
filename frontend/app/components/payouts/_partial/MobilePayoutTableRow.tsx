import {
    transactionDotClassMap,
    transactionStatusClassMap,
} from "@/components/dashboard/_partial";
import React from "react";

interface Props {
    transactionType: string;
    amount: string;
    status: string;
    dateCreated: string;
}

const MobilePayoutTableRow = ({
    transactionType,
    amount,
    status,
    dateCreated,
}: Props) => {
    const transactionStatus = status.toLowerCase();
    return (
        <div className="flex h-[72px] w-full items-center justify-between border border-t-0 border-r-0 border-l-0 border-b-[#E9EAEB] md:hidden dark:border-b-[#22262F]">
            <div className="flex items-center gap-[12px]">
                <div className="flex flex-col gap-1">
                    <h2 className="m-0 text-[14px] font-normal text-[#181D27] dark:text-[#fff]">
                        {transactionType}
                    </h2>
                    <h2 className="m-0 text-[14px] font-normal text-[#535862] dark:text-[#fff]">
                        {dateCreated}
                    </h2>
                </div>
            </div>

            <div className="flex flex-col gap-[4px]">
                <h1 className="m-0 text-right text-[14px] font-semibold text-[#181D27] dark:text-[#fff]">
                    {amount}
                </h1>

                <div
                    className={`ml-auto flex h-[23px] w-fit items-center justify-center gap-1.5 rounded-[30px] border px-2 py-1 text-center text-[10px] ${transactionStatusClassMap[transactionStatus]}`}
                >
                    <span
                        className={`h-[7px] w-[7px] rounded-full ${transactionDotClassMap[transactionStatus]}`}
                    ></span>
                    {status}
                </div>
            </div>
        </div>
    );
};

export default MobilePayoutTableRow;
