import { apiService } from "../index";
import {
    FetchTransactionAnalyticsResponse,
    fetchTransactionResponse,
    fetchTransactionsResponse,
    FormattedTransactionAnalyticsResponse,
    FormattedTransactionResponse,
    FormattedTransactionsResponse,
} from "./transactionsAPI.types";
import { currencyNameToSymbol } from "@/constants/currencyMaps";
import { formatDateAsText } from "@/lib/utils";
import formatCash from "@/lib/formatCash";
import { BaseAPIResponse } from "@/types";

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
            fetchOneTransaction: build.query<
                FormattedTransactionResponse,
                { id: string }
            >({
                query: ({ id }) => ({
                    method: "GET",
                    url: `/transaction/${id}`,
                }),
                transformResponse: (response: fetchTransactionResponse) => {
                    const feeCurrency = response.data.fee_currency;
                    const formattedFee = formatCash(
                        currencyNameToSymbol[feeCurrency],
                        response.data.fee,
                    ) as string;
                    const totalAmount =
                        Number(response.data.from_amount) +
                        (response.data.fee || 0);
                    const total_debited = formatCash(
                        currencyNameToSymbol[feeCurrency],
                        totalAmount,
                    ) as string;
                    const formattedTransaction = {
                        ...response.data,
                        fee: formattedFee,
                        total_debited,
                        created_at: formatDateAsText(response.data.created_at),
                    };

                    return {
                        message: response.message,
                        status: response.status,
                        data: formattedTransaction,
                    };
                },
            }),
            fetchTransactionsAnalytics: build.query<
                FormattedTransactionAnalyticsResponse,
                null
            >({
                query: () => ({
                    method: "GET",
                    url: `/transaction/analytics`,
                }),
                providesTags: ["Transactions"],
                transformResponse: (
                    response: FetchTransactionAnalyticsResponse,
                ) => {
                    return {
                        data: {
                            total_inflows: `${formatCash(currencyNameToSymbol[response.data.currency], response.data.total_inflows / 100)}`,
                            total_outflows: `${formatCash(currencyNameToSymbol[response.data.currency], response.data.total_outflows / 100)}`,
                            total_fees: `${formatCash(currencyNameToSymbol[response.data.currency], response.data.total_fees)}`,
                            number_of_transactions:
                                response.data.number_of_transactions.toString(),
                            currency: response.data.currency,
                        },
                    };
                },
            }),
        }),
    });

export const {
    useFetchTransactionsQuery,
    useFetchOneTransactionQuery,
    useFetchTransactionsAnalyticsQuery,
} = transactionsAPISlice;
