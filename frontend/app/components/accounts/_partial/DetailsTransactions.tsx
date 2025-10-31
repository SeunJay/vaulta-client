import React, { useMemo, useState } from "react";
import { useFetchTransactionsQuery } from "@/apiSlices/transactions/transactionsAPISlice";
import useTransactionsFilters from "@/hooks/transactions/useTransactionsFilters";
import FilterPopover from "@/components/ui/filters/FilterPopover";
import AccountFilterSubsection from "./AccountFilterSubsection";
import DateFilterSubsection from "@/components/ui/filters/DateFilterSubsection";
import SearchBar from "@/components/form/input/SearchBar";
import MobileTableRow from "./MobileTableRow";
import CustomTable from "@/components/tables/CustomTable";
import { useRouter } from "next/navigation";
import { getTransactionsColumns } from "@/components/transactions/_partial/TransactionsColumns";
import { useAppSelector } from "@/redux/hook";
import { getCurrencyDetails } from "@/redux/settings/settingsSlice";

interface Props {
    account_id: string;
}

const DetailsTransactions = ({ account_id }: Props) => {
    const currencySettings = useAppSelector(getCurrencyDetails);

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

    const columns = getTransactionsColumns();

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
                    router.push(`/transactions/${item.id}`);
                }}
                resource="Transactions"
                isShowControls={false}
            />
        </div>
    );
};

export default DetailsTransactions;
