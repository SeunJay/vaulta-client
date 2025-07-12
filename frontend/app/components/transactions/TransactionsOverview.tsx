"use client";
import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "../ui/button";
import TransactionsAnalytics from "./TransactionsAnalytics";
import FilterPopover from "../ui/filters/FilterPopover";
import SearchBar from "../form/input/SearchBar";
import useTransactionsFilters from "@/hooks/transactions/useTransactionsFilters";
import DateFilterSubsection from "../ui/filters/DateFilterSubsection";
import AccountFilterSubsection from "../accounts/_partial/AccountFilterSubsection";
import { ColumnDef } from "@tanstack/react-table";
import { FormattedAllTransaction } from "@/apiSlices/transactions/transactionsAPI.types";
import InflowIcon from "../svg_components/InflowIcon";
import OutFlowIcon from "../svg_components/OutFlowIcon";
import {
    transactionDotClassMap,
    transactionStatusClassMap,
} from "../dashboard/_partial";
import { useFetchTransactionsQuery } from "@/apiSlices/transactions/transactionsAPISlice";
import CustomTable from "../tables/CustomTable";
import MobileTableRow from "../accounts/_partial/MobileTableRow";
import ViewTransactionDetailsModal from "../modals/transactions/ViewTransactionDetailsModal";
import DownloadIcon from "../svg_components/DownloadIcon";
import DownloadModal from "../modals/download/DownloadModal";

const TransactionsOverview = () => {
    const [viewTransactionModal, setViewTransactionModal] = useState(false);
    const [downloadModal, setDownloadModal] = useState(false);
    const [downloadType, setDownloadType] = useState("");
    const [clickedTransactionId, setClickedTransactionId] = useState("");
    const [cursor, setCursor] = useState("");
    const [searchTerm, setSearchTerm] = useState("");

    const router = useRouter();

    const handleCursorChange = (cursor: string) => {
        setCursor(cursor);
    };

    const handleDownloadTypeChange = (type: string) => {
        setDownloadType(type);
    };

    const handleTransactionDetailsModalVisibility = (status: boolean) => {
        setViewTransactionModal(status);
    };

    const handleDownloadModalVisibility = (status: boolean) => {
        setDownloadModal(status);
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

    const startDate = dateRange ? dateRange?.from?.toISOString() : "";
    const endDate = dateRange ? dateRange?.to?.toISOString() : "";

    const { data, isFetching } = useFetchTransactionsQuery({
        cursor,
        searchTerm,
        filter: {
            status: checkedStatuses.length > 0 ? checkedStatuses : "",
            mode,
            startDate: startDate || "",
            endDate: endDate || "",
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
            <ViewTransactionDetailsModal
                isOpen={viewTransactionModal}
                transactionId={clickedTransactionId}
                handleModalVisibility={handleTransactionDetailsModalVisibility}
            />
            <DownloadModal
                isOpen={downloadModal}
                dateRange={dateRange}
                handleModalVisibility={handleDownloadModalVisibility}
                handleDateRangeChange={handleDateRangeChange}
                downloadType={downloadType}
                handleDownloadTypeChange={handleDownloadTypeChange}
            />
            <TransactionsAnalytics />

            <div className="mt-[50px] flex flex-col justify-between gap-[16px] md:mt-[24px] md:flex-row md:items-center">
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
                        options={["pending", "success", "failed"]}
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

                <div className="flex items-center justify-between gap-[10px] md:w-[488px]">
                    {/* md:!w-[320px] */}
                    <SearchBar
                        onSearch={handleSearch}
                        placeholder="Search account name or reference number"
                        className="md:!w-[350px]"
                    />
                    <div
                        className="flex h-[38px] w-[118px] cursor-pointer items-center gap-[6px] rounded-[8px] border border-[#D5D7DA] p-[8px] dark:border-[#22262F]"
                        role="button"
                        onClick={() => setDownloadModal(true)}
                    >
                        <DownloadIcon />
                        <span className="text-[14px] leading-[20px] text-[#414651] dark:text-white">
                            Download
                        </span>
                    </div>
                </div>
            </div>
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
                    setClickedTransactionId(item.id);
                    router.push(`/transactions/${item.id}`);
                }}
                resource="Transactions"
                isShowControls={false}
            />
        </div>
    );
};

export default TransactionsOverview;
