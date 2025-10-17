import React, { useMemo, useState } from "react";
import CustomTable from "../tables/CustomTable";
import MobileTableRow from "../accounts/_partial/MobileTableRow";
import ViewTransactionDetailsModal from "../modals/transactions/ViewTransactionDetailsModal";
import { useFetchTransactionsQuery } from "@/apiSlices/transactions/transactionsAPISlice";
import { useRouter } from "next/navigation";
import { getTransactionsColumns } from "../transactions/_partial/TransactionsColumns";
import { useAppSelector } from "@/redux/hook";
import { getCurrencyDetails } from "@/redux/settings/settingsSlice";

const RecentActivityContainer = () => {
    const currencySettings = useAppSelector(getCurrencyDetails);
    const router = useRouter();
    const [viewTransactionModal, setViewTransactionModal] = useState(false);
    const [clickedTransactionId, setClickedTransactionId] = useState("");
    const [cursor, setCursor] = useState("");

    const { data, isFetching } = useFetchTransactionsQuery({
        cursor,
        searchTerm: "",
    });

    const handleCursorChange = (cursor: string) => {
        setCursor(cursor);
    };

    const handleTransactionDetailsModalVisibility = (status: boolean) => {
        setViewTransactionModal(status);
    };

    const columns = getTransactionsColumns();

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
        <div className="w-full">
            <ViewTransactionDetailsModal
                isOpen={viewTransactionModal}
                transactionId={clickedTransactionId}
                handleModalVisibility={handleTransactionDetailsModalVisibility}
            />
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
                <section className="mb-[-10px] hidden h-[69px] w-full items-center rounded-t-lg border border-b-0 border-[#E9EAEB] px-5.5 md:flex dark:border-[#373A41] dark:bg-[#0C0E12]">
                    <div className="flex w-full justify-between gap-2">
                        <h2 className="font-semibold">Recent Activity</h2>
                    </div>
                </section>
            ) : null}

            <CustomTable
                isLoading={isFetching}
                data={formattedTransactions || []}
                columns={columns}
                page={data?.pageInfo.page || 1}
                previousCursor={data?.pageInfo.previous_cursor || ""}
                nextCursor={data?.pageInfo.next_cursor || ""}
                handleCursorChange={handleCursorChange}
                hasNextPage={false}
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

export default RecentActivityContainer;
