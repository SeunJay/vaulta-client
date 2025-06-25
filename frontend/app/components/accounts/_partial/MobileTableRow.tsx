import {
    transactionDotClassMap,
    transactionStatusClassMap,
} from "@/components/dashboard/_partial";
import ViewTransactionDetailsModal from "@/components/modals/transactions/ViewTransactionDetailsModal";
import InflowIcon from "@/components/svg_components/InflowIcon";
import OutFlowIcon from "@/components/svg_components/OutFlowIcon";
import { useRouter } from "next/navigation";
import React, { useState } from "react";

interface Props {
    id: string;
    category: string;
    transactionType: string;
    amount: string;
    status: string;
    dateCreated: string;
}

const MobileTableRow = ({
    id,
    category,
    transactionType,
    amount,
    status,
    dateCreated,
}: Props) => {
    const router = useRouter();
    const [viewTransactionModal, setViewTransactionModal] = useState(false);
    const handleTransactionDetailsModalVisibility = (status: boolean) => {
        setViewTransactionModal(status);
    };

    const isInflow = category.toLowerCase() === "inflow";
    const transactionStatus = status.toLowerCase();
    const date = dateCreated.split("*")[0];
    const time = dateCreated.split("*")[1];
    return (
        <div
            className="mt-[15px] flex h-[72px] w-full items-center justify-between border border-t-0 border-r-0 border-l-0 border-b-[#E9EAEB] md:hidden dark:border-b-[#22262F]"
            onClick={() => {
                router.push(`/transactions/${id}`);
            }}
        >
            <ViewTransactionDetailsModal
                transactionId={id}
                isOpen={viewTransactionModal}
                handleModalVisibility={handleTransactionDetailsModalVisibility}
            />
            <div className="flex items-center gap-[12px]">
                <span
                    className={`flex h-[24px] w-[24px] items-center justify-center rounded-[4.8px] border ${isInflow ? "border-[#ABEFC6] bg-[#ECFDF3] dark:border-[#085D3A] dark:bg-[#053321]" : "border-[#FECDCA] bg-[#FEF3F2] dark:border-[#912018] dark:bg-[#55160C]"}`}
                >
                    {isInflow ? <InflowIcon /> : <OutFlowIcon />}
                </span>

                <div className="flex flex-col gap-1">
                    <h2 className="m-0 text-[14px] font-normal text-[#181D27] dark:text-[#fff]">
                        {transactionType}
                    </h2>
                    <h2 className="m-0 flex items-center gap-0.5 text-[14px] font-normal text-[#535862] dark:text-[#fff]">
                        <span>{date}</span>
                        <span>, {time}</span>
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

export default MobileTableRow;
