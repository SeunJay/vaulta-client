"use client";
import React, { useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import SearchBar from "../form/input/SearchBar";
import { ColumnDef } from "@tanstack/react-table";
import { FormattedAllTransaction } from "@/apiSlices/transactions/transactionsAPI.types";
import {
    transactionDotClassMap,
    transactions,
    transactionStatusClassMap,
} from "../dashboard/_partial";
import CustomTable from "../tables/CustomTable";
import InflowIcon from "../svg_components/InflowIcon";
import OutFlowIcon from "../svg_components/OutFlowIcon";
import MobileTableRow from "./_partial/MobileTableRow";
import useTransactionsFilters from "@/hooks/transactions/useTransactionsFilters";
import FilterPopover from "../ui/filters/FilterPopover";
import AccountFilterSubsection from "./_partial/AccountFilterSubsection";
import DateFilterSubsection from "../ui/filters/DateFilterSubsection";
import ViewTransactionDetailsModal from "../modals/transactions/ViewTransactionDetailsModal";

const TransactionHistory = () => {
    const [viewTransactionModal, setViewTransactionModal] = useState(false);
    const {
        isFilterOpen,
        toggleFilterPopover,
        isTypeOpen,
        toggleTypePopover,
        isStatusOpen,
        toggleStatusPopover,
        checkedStatuses,
        checkedTypes,
        toggleStatus,
        toggleType,
        isDateOpen,
        toggleDatePopover,
        dateRange,
        handleDateRangeChange,
    } = useTransactionsFilters();

    const handleSearch = (query: string) => {};

    const handleCursorChange = (cursor: string) => {};

    const handleTransactionDetailsModalVisibility = (status: boolean) => {
        setViewTransactionModal(status);
    };

    const columns = useMemo<ColumnDef<FormattedAllTransaction>[]>(
        () => [
            {
                accessorKey: "category",
                header: ({ column }) => {
                    return (
                        <Button
                            variant="ghost"
                            onClick={() =>
                                column.toggleSorting(
                                    column.getIsSorted() === "asc",
                                )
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
                                column.toggleSorting(
                                    column.getIsSorted() === "asc",
                                )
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
                                column.toggleSorting(
                                    column.getIsSorted() === "asc",
                                )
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
                                column.toggleSorting(
                                    column.getIsSorted() === "asc",
                                )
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
                        <div className="flex w-[100px]">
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
                                column.toggleSorting(
                                    column.getIsSorted() === "asc",
                                )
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
                                column.toggleSorting(
                                    column.getIsSorted() === "asc",
                                )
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
        ],
        [],
    );

    return (
        <section className="mt-[24px]">
            <ViewTransactionDetailsModal
                transactionId=""
                isOpen={viewTransactionModal}
                handleModalVisibility={handleTransactionDetailsModalVisibility}
            />
            <div className="flex w-full items-center justify-between">
                <h2 className="m-0 text-[16px] font-semibold text-[#181D27] dark:text-[#F7F7F7]">
                    Transaction History
                </h2>

                <p className="m-0 text-[12px] font-medium text-[#424242]">
                    1-10 of 100
                </p>
            </div>

            <div className="relative mt-[16px] flex items-center justify-between gap-[16px]">
                <FilterPopover
                    isOpen={isFilterOpen}
                    toggleFilterPopover={toggleFilterPopover}
                >
                    <AccountFilterSubsection
                        label="Type"
                        open={isTypeOpen}
                        onOpen={toggleTypePopover}
                        options={["inflow", "outflow"]}
                        checkedStatuses={checkedTypes}
                        onToggle={toggleType}
                    />
                    <AccountFilterSubsection
                        label="Status"
                        open={isStatusOpen}
                        onOpen={toggleStatusPopover}
                        options={["successful", "pending", "failed"]}
                        checkedStatuses={checkedStatuses}
                        onToggle={toggleStatus}
                    />
                    <DateFilterSubsection
                        isDateOpen={isDateOpen}
                        toggleDatePopover={toggleDatePopover}
                        dateRange={dateRange}
                        handleDateRangeChange={handleDateRangeChange}
                    />
                </FilterPopover>

                <div className="flex items-center gap-[10px]">
                    <SearchBar
                        onSearch={handleSearch}
                        placeholder="Search"
                        className="!flex-1 md:!w-[320px]"
                    />
                </div>
            </div>

            <div className="lg:hidden">
                {transactions.map((transaction, i) => (
                    <MobileTableRow
                        key={i}
                        id={transaction.id}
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
                onSelectItem={item => {
                    setViewTransactionModal(true);
                }}
                resource="Transactions"
                isShowControls={false}
            />
        </section>
    );
};

export default TransactionHistory;
