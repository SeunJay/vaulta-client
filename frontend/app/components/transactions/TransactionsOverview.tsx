"use client";
import React, { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import TransactionsAnalytics from "./TransactionsAnalytics";
import FilterPopover from "../ui/filters/FilterPopover";
import SearchBar from "../form/input/SearchBar";
import useTransactionsFilters from "@/hooks/transactions/useTransactionsFilters";
import DateFilterSubsection from "../ui/filters/DateFilterSubsection";
import AccountFilterSubsection from "../accounts/_partial/AccountFilterSubsection";
import { useFetchTransactionsQuery } from "@/apiSlices/transactions/transactionsAPISlice";
import CustomTable from "../tables/CustomTable";
import MobileTableRow from "../accounts/_partial/MobileTableRow";
import ViewTransactionDetailsModal from "../modals/transactions/ViewTransactionDetailsModal";
import DownloadIcon from "../svg_components/DownloadIcon";
import DownloadModal from "../modals/download/DownloadModal";
import { getTransactionsColumns } from "./_partial/TransactionsColumns";
import { useAppSelector } from "@/redux/hook";
import { getCurrencyDetails } from "@/redux/settings/settingsSlice";

const TransactionsOverview = () => {
    const currencySettings = useAppSelector(getCurrencyDetails);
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
            channel: "app",
        },
    });

    const formattedTransactions = useMemo(() => {
        if (!data?.transactions) return [];

        return data.transactions.map((transaction, i) => {
            const amountCurrency =
                transaction.category.toLowerCase() === "inflow"
                    ? transaction.to_currency
                    : transaction.from_currency;

            const amountSign = currencySettings[amountCurrency]?.sign || "";
            const firstCharacter = transaction.amount.charAt(0);
            let amount = transaction.amount.slice(1);
            amount = `${firstCharacter}${amountSign}${amount}`;

            return {
                ...transaction,
                amount,
                fee: `${currencySettings[transaction.feeCurrency]?.sign || ""}${transaction.fee}`,
            };
        });
    }, [data, currencySettings]);

    const columns = getTransactionsColumns();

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

                {/* md:w-[488px] */}
                <div className="flex items-center justify-between gap-[10px]">
                    {/* md:!w-[320px] */}
                    <SearchBar
                        onSearch={handleSearch}
                        placeholder="Search account name or reference number"
                        className="md:!w-[350px]"
                    />
                    {/* <div
                        className="flex h-[38px] w-[118px] cursor-pointer items-center gap-[6px] rounded-[8px] border border-[#D5D7DA] p-[8px] dark:border-[#22262F]"
                        role="button"
                        onClick={() => setDownloadModal(true)}
                    >
                        <DownloadIcon />
                        <span className="text-[14px] leading-[20px] text-[#414651] dark:text-white">
                            Download
                        </span>
                    </div> */}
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
                <div className="mt-[24px] mb-[-10px] hidden h-[69px] w-full items-center rounded-t-lg border border-b-0 border-[#E9EAEB] px-5.5 md:flex dark:border-[#373A41] dark:bg-[#0C0E12]">
                    <div className="flex w-full justify-between gap-2">
                        <h2 className="font-semibold">Transaction</h2>
                    </div>
                </div>
            ) : null}

            <CustomTable
                isLoading={isFetching}
                data={formattedTransactions || []}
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
