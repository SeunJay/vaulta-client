import { Column, ColumnDef } from "@tanstack/react-table";
import { Button } from "@/components/ui/button";
import { ArrowUpDown } from "lucide-react";
import { FormattedAllTransaction } from "@/apiSlices/transactions/transactionsAPI.types";
import InflowIcon from "@/components/svg_components/InflowIcon";
import OutFlowIcon from "@/components/svg_components/OutFlowIcon";
import {
    transactionDotClassMap,
    transactionStatusClassMap,
} from "@/components/dashboard/_partial";

const renderHeader = (
    label: string,
    column: Column<FormattedAllTransaction, unknown>,
) => (
    <Button
        variant="ghost"
        onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
        className="text-[12px] text-[#717680]"
    >
        {label}
        {/* <ArrowUpDown /> */}
    </Button>
);

export const getTransactionsColumns =
    (): ColumnDef<FormattedAllTransaction>[] => [
        {
            accessorKey: "category",
            header: ({ column }) => renderHeader("Category", column),
            cell: ({ row }) => {
                const category = row.getValue("category") as string;
                const isInflow = category.toLowerCase() === "inflow";
                return (
                    <div className="flex items-center gap-[12px] text-[13px] text-[#535862] dark:text-[#fff]">
                        <span
                            className={`flex h-[24px] w-[24px] items-center justify-center rounded-[4.8px] border ${isInflow ? "border-[#ABEFC6] bg-[#ECFDF3] dark:border-[#085D3A] dark:bg-[#053321]" : "border-[#FECDCA] bg-[#FEF3F2] dark:border-[#912018] dark:bg-[#55160C]"}`}
                        >
                            {isInflow ? <InflowIcon /> : <OutFlowIcon />}
                        </span>
                        <span className="text-[13px] font-medium text-[#181D27] dark:text-white">
                            {row.getValue("category")}
                        </span>
                    </div>
                );
            },
        },
        {
            accessorKey: "reference",
            header: ({ column }) => renderHeader("Reference", column),
            cell: ({ row }) => (
                <div className="text-[14px] text-[#535862] dark:text-[#fff]">
                    {row.getValue("reference")}
                </div>
            ),
        },
        {
            accessorKey: "amount",
            header: ({ column }) => renderHeader("Amount", column),
            cell: ({ row }) => (
                <div className="pl-4 text-[14px] font-medium text-[#181D27] dark:text-[#fff]">
                    {row.getValue("amount")}
                </div>
            ),
        },
        {
            accessorKey: "fee",
            header: ({ column }) => renderHeader("Fee", column),
            cell: ({ row }) => (
                <div className="pl-4 text-[14px] text-[#535862] dark:text-[#fff]">
                    {row.getValue("fee")}
                </div>
            ),
        },
        {
            accessorKey: "transactionType",
            header: ({ column }) => renderHeader("Transaction Type", column),
            cell: ({ row }) => (
                <div className="pl-6 text-[14px] text-[#535862] dark:text-[#fff]">
                    {row.getValue("transactionType")}
                </div>
            ),
        },
        {
            accessorKey: "status",
            header: ({ column }) => renderHeader("Status", column),
            cell: ({ row }) => {
                const status = row.getValue("status") as string;
                const transactionStatus = status.toLowerCase();
                return (
                    <div className="flex w-[100px]">
                        <div
                            className={`flex h-[28px] w-fit items-center justify-center gap-1.5 rounded-[30px] border px-2 py-1 text-center text-[13px] capitalize ${transactionStatusClassMap[transactionStatus]}`}
                        >
                            <span
                                className={`h-[7px] w-[7px] rounded-full ${transactionDotClassMap[transactionStatus]}`}
                            ></span>
                            {row.getValue("status")}
                        </div>
                    </div>
                );
            },
        },
        {
            accessorKey: "dateCreated",
            header: ({ column }) => renderHeader("Date Created", column),
            cell: ({ row }) => {
                const dateValue = row.getValue("dateCreated") as string;
                const date = dateValue.split("*")[0];
                const time = dateValue.split("*")[1];
                return (
                    <div className="flex w-fit flex-col gap-1 pl-3">
                        <span className="text-[14px] font-normal text-[#535862] dark:text-[#fff]">
                            {date}
                        </span>
                        <span className="text-[14px] font-normal text-[#181D27] dark:text-[#fff]">
                            {time}
                        </span>
                    </div>
                );
            },
        },
    ];
