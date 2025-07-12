import { ColumnDef } from "@tanstack/react-table";
import React, { useState } from "react";
import { Button } from "../../ui/button";

import { FormattedAllTransaction } from "@/apiSlices/transactions/transactionsAPI.types";
import { useFetchTransactionsQuery } from "@/apiSlices/transactions/transactionsAPISlice";
import useTransactionsFilters from "@/hooks/transactions/useTransactionsFilters";
import {
    transactionDotClassMap,
    transactionStatusClassMap,
} from "@/components/dashboard/_partial";
import InflowIcon from "@/components/svg_components/InflowIcon";
import OutFlowIcon from "@/components/svg_components/OutFlowIcon";
import FilterPopover from "@/components/ui/filters/FilterPopover";
import AccountFilterSubsection from "./AccountFilterSubsection";
import DateFilterSubsection from "@/components/ui/filters/DateFilterSubsection";
import SearchBar from "@/components/form/input/SearchBar";
import MobileTableRow from "./MobileTableRow";
import CustomTable from "@/components/tables/CustomTable";
import { useRouter } from "next/navigation";

interface Props {
    account_id: string;
}

const DetailsTransactions = ({ account_id }: Props) => {
    const [cursor, setCursor] = useState("");
    const [searchTerm, setSearchTerm] = useState("");

    const router = useRouter();

    const handleCursorChange = (cursor: string) => {
        setCursor(cursor);
    };

    const handleSearch = (query: string) => {
        setSearchTerm(query);
    };

    const {
        isTypeOpen,
        toggleTypePopover,
        checkedTypes,
        toggleFilterPopover,
        isFilterOpen,
        toggleType,
        dateRange,
        isDateOpen,
        toggleDatePopover,
        handleDateRangeChange,
        isStatusOpen,
        toggleStatus,
        toggleStatusPopover,
        checkedStatuses,
    } = useTransactionsFilters();

    const mode = checkedTypes.map(type =>
        type.toLowerCase() === "inflow" ? "credit" : "debit",
    );

    const { data, isFetching } = useFetchTransactionsQuery({
        cursor,
        searchTerm,
        filter: {
            source_id: account_id,
            status: checkedStatuses.length > 0 ? checkedStatuses : "",
            mode,
        },
    });

    const columns: ColumnDef<FormattedAllTransaction>[] = [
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
                        <span className="text-[13px] font-medium text-[#181D27] dark:text-white">
                            {row.getValue("category")}
                        </span>
                    </div>
                );
            },
        },
        {
            accessorKey: "reference",
            header: ({ column }) => {
                return (
                    <Button
                        variant="ghost"
                        className="p-0 text-[12px] text-[#717680] dark:text-[#fff]"
                    >
                        Reference
                    </Button>
                );
            },
            cell: ({ row }) => (
                <div className="text-[14px] text-[#535862] dark:text-[#fff]">
                    {row.getValue("reference")}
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
                <div className="pl-4 text-[14px] font-medium text-[#181D27] dark:text-[#fff]">
                    {row.getValue("amount")}
                </div>
            ),
        },
        {
            accessorKey: "fee",
            header: ({ column }) => {
                return (
                    <Button
                        variant="ghost"
                        onClick={() =>
                            column.toggleSorting(column.getIsSorted() === "asc")
                        }
                        className="text-[12px] text-[#717680] dark:text-[#fff]"
                    >
                        Fee
                    </Button>
                );
            },
            cell: ({ row }) => (
                <div className="pl-4 text-[14px] text-[#535862] dark:text-[#fff]">
                    {row.getValue("fee")}
                </div>
            ),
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
                <div className="text-[14px] text-[#535862] dark:text-[#fff]">
                    {row.getValue("transactionType")}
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
                        className="p-0 text-[12px] text-[#717680] capitalize dark:text-[#fff]"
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

    return (
        <div className="flex w-full flex-col">
            <section className="flex w-full items-center justify-between gap-[16px]">
                <div className="mt-[50px] flex w-full items-center justify-between gap-[16px] md:mt-[24px]">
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
                            options={["pending", "success"]}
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

                    <div className="flex w-[488px] items-center">
                        {/* md:!w-[320px] */}
                        <SearchBar
                            onSearch={handleSearch}
                            placeholder="Search account name or reference number"
                            className="!flex-1 md:!w-[488px]"
                        />
                    </div>
                </div>
            </section>
            <div className="lg:hidden">
                {data?.transactions !== undefined &&
                data?.transactions.length > 0
                    ? data?.transactions.map((transaction, i) => (
                          <MobileTableRow
                              key={i}
                              id={transaction.id}
                              category={transaction.category}
                              transactionType={transaction.transactionType}
                              amount={transaction.amount}
                              status={transaction.status}
                              dateCreated={transaction.dateCreated}
                          />
                      ))
                    : null}
            </div>
            {data?.transactions !== undefined &&
            data?.transactions.length > 0 ? (
                <div className="mt-[24px] mb-[-10px] hidden h-[69px] w-full items-center rounded-t-lg border border-b-0 border-[#E9EAEB] px-5.5 md:flex dark:border-[#373A41]">
                    <div className="flex w-full justify-between gap-2">
                        <h2 className="font-semibold">Transaction</h2>
                    </div>
                </div>
            ) : null}
            <CustomTable
                isLoading={isFetching}
                data={data?.transactions || []}
                columns={columns}
                page={data?.pageInfo.page || 1}
                previousCursor={data?.pageInfo.previous_cursor || ""}
                nextCursor={data?.pageInfo.next_cursor || ""}
                handleCursorChange={handleCursorChange}
                hasNextPage={data?.pageInfo?.hasNextPage}
                isRowSelection={false}
                onSelectItem={item => {
                    router.push(`/transactions/${item.id}`);
                }}
                resource="Transactions"
                isShowControls={false}
            />
        </div>
    );
};

export default DetailsTransactions;
