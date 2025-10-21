import React from "react";
import {
    transactionDotClassMap,
    transactionStatusClassMap,
} from "@/components/dashboard/_partial";
import ArrowDownLeftIcon from "@/components/svg_components/ArrowDownLeftIcon";
import ArrowUpRightIcon from "@/components/svg_components/ArrowUpRightIcon";
import { TransactionHeaderProps } from "./types";

const TransactionHeader: React.FC<TransactionHeaderProps> = ({
    isCredit,
    transactionAmount,
    currencySign,
    toAccountName,
    status,
}) => {
    const displayStatus = status === "pending-approval" ? "Processing" : status;

    return (
        <div className="h-[88px] w-full rounded-[8px] border border-[#E9EAEB] px-[16px] py-[10px] md:w-[446px] dark:border-[#45464b]">
            <div className="flex h-full flex-col gap-[0px]">
                <div className="flex justify-between">
                    <div className="flex gap-2.5">
                        <div
                            className={`flex h-[42px] w-[42px] items-center justify-center rounded-full border-2 ${
                                isCredit ? "border-[#bfead6]" : "border-[#f0a9a5]"
                            }`}
                        >
                            <div
                                className={`flex h-[30px] w-[30px] items-center justify-center rounded-full border-2 ${
                                    isCredit ? "border-[#49ce92]" : "border-[#ec4138]"
                                }`}
                            >
                                {isCredit ? (
                                    <ArrowDownLeftIcon />
                                ) : (
                                    <ArrowUpRightIcon
                                        strokeColor={isCredit ? "#079455" : "#ec4138"}
                                    />
                                )}
                            </div>
                        </div>

                        <div className="flex flex-col gap-[2px]">
                            <h2 className="m-0 text-[14px] font-normal text-[#181D27] dark:text-white">
                                Transfer
                                {toAccountName ? ` to ${toAccountName}` : ""}
                            </h2>

                            <div className="flex flex-col gap-[4px]">
                                <p className="m-0 text-[24px] font-bold text-[#181D27] dark:text-white">
                                    {currencySign}
                                    {transactionAmount}
                                </p>
                            </div>
                        </div>
                    </div>

                    <div
                        className={`flex h-[20px] w-fit items-center justify-center gap-1.5 rounded-[30px] border px-2 py-0.5 text-center text-[13px] capitalize ${
                            transactionStatusClassMap[status]
                        }`}
                    >
                        <span
                            className={`h-[7px] w-[7px] rounded-full ${
                                transactionDotClassMap[status]
                            }`}
                        />
                        {displayStatus}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default TransactionHeader;