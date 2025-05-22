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
import Link from "next/link";
import { FormattedAllPayouts } from "@/apiSlices/payouts/payoutsAPI.types";
import { ColumnDef } from "@tanstack/react-table";
import {
    transactionDotClassMap,
    transactionStatusClassMap,
} from "../dashboard/_partial";
import { payouts } from "./_partial";
import CustomTable from "../tables/CustomTable";
import MobilePayoutTableRow from "./_partial/MobilePayoutTableRow";
import usePayoutsFilters from "@/hooks/payouts/usePayoutsFilters";
import FilterPopover from "../ui/filters/FilterPopover";
import AccountFilterSubsection from "../accounts/_partial/AccountFilterSubsection";
import DateFilterSubsection from "../ui/filters/DateFilterSubsection";

const PayoutsOverview = () => {
    const {
        isFilterOpen,
        toggleFilterPopover,
        toggleType,
        isDateOpen,
        toggleDatePopover,
        dateRange,
        handleDateRangeChange,
        isTypeOpen,
        toggleTypePopover,
        checkedTypes,
    } = usePayoutsFilters();

    const handleSearch = (query: string) => {};

    const handleCursorChange = (cursor: string) => {};

    const columns: ColumnDef<FormattedAllPayouts>[] = [
        {
            accessorKey: "recipientName",
            header: ({ column }) => {
                return (
                    <Button
                        variant="ghost"
                        onClick={() =>
                            column.toggleSorting(column.getIsSorted() === "asc")
                        }
                        className="p-0 text-[12px] text-[#717680] dark:text-[#fff]"
                    >
                        Recipient Name
                    </Button>
                );
            },
            cell: ({ row }) => {
                return (
                    <div className="flex items-center gap-[12px] text-[13px] text-[#535862] dark:text-[#fff]">
                        <span className="">
                            {row.getValue("recipientName")}
                        </span>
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
                    <span className="rounded-[6px] border border-[#D5D7DA] px-[6px] py-[2px]">
                        {row.getValue("transactionType")}
                    </span>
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
        <section className="flex h-auto w-full flex-col">
            <div className="flex items-center justify-between gap-[16px]">
                <FilterPopover
                    isOpen={isFilterOpen}
                    toggleFilterPopover={toggleFilterPopover}
                >
                    <AccountFilterSubsection
                        label="Type"
                        open={isTypeOpen}
                        onOpen={toggleTypePopover}
                        options={["single", "bulk"]}
                        checkedStatuses={checkedTypes}
                        onToggle={toggleType}
                    />

                    <DateFilterSubsection
                        isDateOpen={isDateOpen}
                        toggleDatePopover={toggleDatePopover}
                        dateRange={dateRange}
                        handleDateRangeChange={handleDateRangeChange}
                    />
                </FilterPopover>

                <div className="flex w-[488px] items-center gap-[10px]">
                    <SearchBar
                        onSearch={handleSearch}
                        placeholder="Search"
                        className="!flex-1 md:!w-[320px]"
                    />

                    <Link
                        href={"/payouts/initiate"}
                        className="hidden h-[40px] w-[165px] items-center justify-center gap-[8px] rounded-[8px] bg-[#EAAA08] px-[16px] py-[10px] md:flex"
                    >
                        <span className="text-[14px] leading-[20px] font-normal text-[#fff]">
                            Initiate Payout
                        </span>
                    </Link>
                </div>
            </div>

            <div className="mt-[20px] lg:hidden">
                {payouts.map((payout, i) => (
                    <MobilePayoutTableRow
                        key={i}
                        transactionType={payout.transactionType}
                        amount={payout.amount}
                        status={payout.status}
                        dateCreated={payout.dateCreated}
                    />
                ))}
            </div>
            <div className="mt-[24px] mb-[-10px] hidden h-[69px] w-full items-center rounded-t-lg border border-b-0 border-[#E9EAEB] px-5.5 md:flex dark:border-[#373A41]">
                <div className="flex w-full justify-between gap-2">
                    <h2 className="font-semibold">Payouts</h2>
                </div>
            </div>

            <CustomTable
                isLoading={false}
                data={payouts}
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

export default PayoutsOverview;
