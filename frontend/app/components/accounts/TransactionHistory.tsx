"use client";
import React, { useState } from "react";
import SearchBar from "../form/input/SearchBar";
import { transactions } from "../dashboard/_partial";
import CustomTable from "../tables/CustomTable";
import MobileTableRow from "./_partial/MobileTableRow";
import useTransactionsFilters from "@/hooks/transactions/useTransactionsFilters";
import FilterPopover from "../ui/filters/FilterPopover";
import AccountFilterSubsection from "./_partial/AccountFilterSubsection";
import DateFilterSubsection from "../ui/filters/DateFilterSubsection";
import ViewTransactionDetailsModal from "../modals/transactions/ViewTransactionDetailsModal";
import { getTransactionsColumns } from "../transactions/_partial/TransactionsColumns";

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

    const columns = getTransactionsColumns();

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
