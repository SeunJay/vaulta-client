import { BaseAPIResponse } from "@/types";
import { apiService } from "../index";
import {
    fetchTransactionsResponse,
    FormattedTransactionsResponse,
} from "./transactionsAPI.types";
import { currencyNameToSymbol } from "@/constants/currencyMaps";
import { formatDateAsText } from "@/lib/utils";
import formatCash from "@/lib/formatCash";

export const transactionsAPISlice = apiService
    .enhanceEndpoints({
        addTagTypes: ["Transactions"],
    })
    .injectEndpoints({
        endpoints: build => ({
            fetchTransactions: build.query<FormattedTransactionsResponse, null>(
                {
                    query: data => ({
                        method: "GET",
                        url: "/transaction",
                    }),
                    providesTags: ["Transactions"],
                    transformResponse: (
                        response: fetchTransactionsResponse,
                    ) => {
                        const formattedTransactions =
                            response.data.transactions.map(transaction => {
                                const isCredit = transaction.mode === "credit";
                                const currency =
                                    currencyNameToSymbol[
                                        transaction.from_currency
                                    ];
                                const feeCurrency = transaction.fee_currency;
                                const formattedFee = formatCash(
                                    currencyNameToSymbol[feeCurrency],
                                    transaction.fee,
                                ) as string;
                                return {
                                    id: transaction.id,
                                    category: isCredit ? "Inflow" : "Outflow",
                                    transactionType:
                                        transaction.transaction_type,
                                    reference: transaction.reference,
                                    amount: `${isCredit ? "+" : "-"}${currency}${transaction.from_amount}`,
                                    status: transaction.status,
                                    fee: formattedFee,
                                    dateCreated: formatDateAsText(
                                        transaction.created_at,
                                    ),
                                    dateCompleted: formatDateAsText(
                                        transaction.updated_at,
                                    ),
                                };
                            });

                        return {
                            transactions: formattedTransactions,
                            pageInfo: {
                                totalCount: response.data.pageInfo.totalCount,
                                page: response.data.pageInfo.page,
                                hasNextPage: response.data.pageInfo.hasNextPage,
                                next_cursor: response.data.pageInfo.next_cursor,
                                previous_cursor:
                                    response.data.pageInfo.previous_cursor,
                            },
                        };
                    },
                },
            ),
            fetchOneTransaction: build.query<BaseAPIResponse, { id: string }>({
                query: ({ id }) => ({
                    method: "GET",
                    url: `/transaction/${id}`,
                }),
            }),
        }),
    });

export const { useFetchTransactionsQuery, useFetchOneTransactionQuery } =
    transactionsAPISlice;
