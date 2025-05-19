"use client";
import React, { useState } from "react";
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from "@/components/ui/popover";
import { Button } from "@/components/ui/button";
import FilterLinesIcon from "../svg_components/FilterLinesIcon";
import SearchBar from "../form/input/SearchBar";
import { ColumnDef } from "@tanstack/react-table";
import { FormattedAllTransactions } from "@/apiSlices/transactions/transactionsAPI.types";
import {
    transactionDotClassMap,
    transactions,
    transactionStatusClassMap,
} from "../dashboard/_partial";
import CustomTable from "../tables/CustomTable";
import InflowIcon from "../svg_components/InflowIcon";
import OutFlowIcon from "../svg_components/OutFlowIcon";
import MobileTableRow from "./_partial/MobileTableRow";
import MultiDatepicker from "../form/multi-datepicker/MultiDatepicker";
import ChevronRightIcon from "../svg_components/ChevronRightIcon";

const TransactionHistory = () => {
    const [isFilterOpen, setIsFilterOpen] = useState(false);
    const [isTypeOpen, setIsTypeOpen] = useState(false);
    const [selectedDates, setSelectedDates] = useState<Date[] | undefined>(
        undefined,
    );

    const handleDateChange = (dates: Date[] | undefined) => {
        setSelectedDates(dates);
        // Optionally trigger filtering logic here
    };

    const handleSearch = (query: string) => {};

    const handleCursorChange = (cursor: string) => {};

    const columns: ColumnDef<FormattedAllTransactions>[] = [
        {
            accessorKey: "category",
            header: ({ column }) => {
                return (
                    <Button
                        variant="ghost"
                        onClick={() =>
                            column.toggleSorting(column.getIsSorted() === "asc")
                        }
                        className="p-0 text-[12px] text-[#717680] dark:text-[#fff]"
                    >
                        Category
                    </Button>
                );
            },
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
                        <span className="">{row.getValue("category")}</span>
                    </div>
                );
            },
        },
        {
            accessorKey: "transactionType",
            header: ({ column }) => {
                return (
                    <Button
                        variant="ghost"
                        onClick={() =>
                            column.toggleSorting(column.getIsSorted() === "asc")
                        }
                        className="p-0 text-[12px] text-[#717680] dark:text-[#fff]"
                    >
                        Transaction Type
                    </Button>
                );
            },
            cell: ({ row }) => (
                <div className="text-[13px] text-[#535862] dark:text-[#fff]">
                    {row.getValue("transactionType")}
                </div>
            ),
        },
        {
            accessorKey: "amount",
            header: ({ column }) => {
                return (
                    <Button
                        variant="ghost"
                        onClick={() =>
                            column.toggleSorting(column.getIsSorted() === "asc")
                        }
                        className="text-[12px] text-[#717680] dark:text-[#fff]"
                    >
                        Amount
                    </Button>
                );
            },
            cell: ({ row }) => (
                <div className="pl-4 text-[13px] text-[#535862] dark:text-[#fff]">
                    {row.getValue("amount")}
                </div>
            ),
        },
        {
            accessorKey: "status",
            header: ({ column }) => {
                return (
                    <Button
                        variant="ghost"
                        onClick={() =>
                            column.toggleSorting(column.getIsSorted() === "asc")
                        }
                        className="p-0 text-[12px] text-[#717680] dark:text-[#fff]"
                    >
                        Status
                    </Button>
                );
            },
            cell: ({ row }) => {
                const status = row.getValue("status") as string;
                const transactionStatus = status.toLowerCase();
                return (
                    <div className="flex w-[100px] items-center justify-center">
                        <div
                            className={`flex h-[28px] w-fit items-center justify-center gap-1.5 rounded-[30px] border px-2 py-1 text-center text-[13px] ${transactionStatusClassMap[transactionStatus]}`}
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
            header: ({ column }) => {
                return (
                    <Button
                        variant="ghost"
                        onClick={() =>
                            column.toggleSorting(column.getIsSorted() === "asc")
                        }
                        className="p-0 text-[12px] text-[#717680] dark:text-[#fff]"
                    >
                        Date Created
                    </Button>
                );
            },
            cell: ({ row }) => (
                <div className="w-fit pl-3 text-[13px] font-normal text-[#535862] dark:text-[#fff]">
                    {row.getValue("dateCreated")}
                </div>
            ),
        },
        {
            accessorKey: "dateCompleted",
            header: ({ column }) => {
                return (
                    <Button
                        variant="ghost"
                        onClick={() =>
                            column.toggleSorting(column.getIsSorted() === "asc")
                        }
                        className="p-0 text-[12px] text-[#717680] dark:text-[#fff]"
                    >
                        Date Completed
                    </Button>
                );
            },
            cell: ({ row }) => (
                <div className="w-fit pl-3 text-[13px] font-normal text-[#535862] dark:text-[#fff]">
                    {row.getValue("dateCompleted")}
                </div>
            ),
        },
    ];

    return (
        <section className="mt-[24px]">
            <div className="flex w-full items-center justify-between">
                <h2 className="m-0 text-[16px] font-semibold text-[#181D27] dark:text-[#F7F7F7]">
                    Transaction History
                </h2>

                <p className="m-0 text-[12px] font-medium text-[#424242]">
                    1-10 of 100
                </p>
            </div>

            <div className="mt-[16px] flex items-center justify-between gap-[16px]">
                <Popover
                    open={isFilterOpen}
                    onOpenChange={() => setIsFilterOpen(!isFilterOpen)}
                >
                    <PopoverTrigger asChild>
                        <Button
                            variant="outline"
                            className="h-[40px] cursor-pointer font-normal"
                        >
                            <FilterLinesIcon /> Filters
                        </Button>
                    </PopoverTrigger>
                    <PopoverContent
                        className="flex h-auto w-[200px] flex-col rounded-[8px] p-0"
                        side="right"
                    >
                        <div className="flex h-[36px] w-full items-center justify-between px-[12px] py-[8px]">
                            <span className="text-[14px] leading-[20px] font-normal text-[#535862]">
                                Type
                            </span>

                            <Popover
                                open={isTypeOpen}
                                onOpenChange={() =>
                                    setIsTypeOpen(!isFilterOpen)
                                }
                            >
                                <PopoverTrigger asChild>
                                    <span className="cursor-pointer">
                                        <ChevronRightIcon />
                                    </span>
                                </PopoverTrigger>
                                <PopoverContent
                                    className="left-0 flex h-auto w-[220px] flex-col p-[8px]"
                                    side="right"
                                ></PopoverContent>
                            </Popover>
                        </div>
                    </PopoverContent>
                </Popover>

                <div className="flex items-center gap-[10px]">
                    <SearchBar
                        onSearch={handleSearch}
                        placeholder="Search"
                        className="!flex-1 md:!w-[320px]"
                    />
                    <div className="hidden md:block">
                        <MultiDatepicker
                            name="transaction-dates"
                            value={
                                selectedDates?.map(date =>
                                    date.toISOString(),
                                ) || []
                            }
                            onChange={handleDateChange}
                            showIcon={false}
                        />
                    </div>
                </div>
            </div>

            <div className="lg:hidden">
                {transactions.map((transaction, i) => (
                    <MobileTableRow
                        key={i}
                        category={transaction.category}
                        transactionType={transaction.transactionType}
                        amount={transaction.amount}
                        status={transaction.status}
                        dateCreated={transaction.dateCreated}
                    />
                ))}
            </div>

            <div className="mt-[24px] hidden h-[69px] w-full items-center rounded-t-lg border border-b-0 border-[#E9EAEB] px-5.5 md:flex dark:border-[#373A41]">
                <div className="flex w-full justify-between gap-2">
                    <h2 className="font-semibold">Transactions</h2>
                </div>
            </div>

            <CustomTable
                isLoading={false}
                data={transactions}
                columns={columns}
                page={1}
                previousCursor={""}
                nextCursor={""}
                handleCursorChange={handleCursorChange}
                hasNextPage={false}
                onSelectItem={item => {}}
                resource="Transactions"
                isShowControls={false}
            />
        </section>
    );
};

export default TransactionHistory;
