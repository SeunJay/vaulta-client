import { apiService } from "../index";
import {
    AllTransactionsParams,
    FetchTransactionAnalyticsResponse,
    FetchTransactionReceiptResponse,
    fetchTransactionResponse,
    fetchTransactionsResponse,
    FormattedTransactionAnalyticsResponse,
    FormattedTransactionResponse,
    FormattedTransactionsResponse,
} from "./transactionsAPI.types";
import { currencyNameToSymbol } from "@/constants/currencyMaps";
import {
    capitalizeFirstLetter,
    formatDateAsText,
    formatToHumanTime,
    formFilterQuery,
    hasAtLeastFiveDecimalPlaces,
    removeEmptyObjectKeys,
} from "@/lib/utils";
import formatCash from "@/lib/formatCash";
import { GenericObject } from "@/types";

export const transactionsAPISlice = apiService
    .enhanceEndpoints({
        addTagTypes: ["Transactions"],
    })
    .injectEndpoints({
        endpoints: build => ({
            fetchTransactions: build.query<
                FormattedTransactionsResponse,
                AllTransactionsParams
            >({
                query: ({
                    cursor = "",
                    limit = 10,
                    searchTerm = "",
                    filter,
                }) => {
                    let filterQuery = "";

                    const trimmedFilterQuery = filter
                        ? removeEmptyObjectKeys(filter)
                        : {};

                    if (
                        trimmedFilterQuery &&
                        Object.keys(trimmedFilterQuery).length > 0
                    ) {
                        filterQuery = formFilterQuery(trimmedFilterQuery);
                    }

                    if (searchTerm.length > 0) {
                        filterQuery = `filter=reference|like|${searchTerm}&logic=or`;
                    }

                    const url =
                        filterQuery.length > 0
                            ? `/transaction?cursor=${cursor}&limit=${limit}&${filterQuery}`
                            : `/transaction?cursor=${cursor}&limit=${limit}`;
                    return {
                        method: "GET",
                        url,
                    };
                },
                providesTags: ["Transactions"],
                transformResponse: (response: fetchTransactionsResponse) => {
                    const formattedTransactions =
                        response.data.transactions?.map(transaction => {
                            const isCredit = transaction.mode === "credit";
                            let fee = transaction.fee ? transaction.fee : 0;
                            fee = transaction.fee_currency_has_minor
                                ? fee / 100
                                : fee;

                            const fromCurrency =
                                currencyNameToSymbol[transaction.from_currency];
                            const toCurrency =
                                currencyNameToSymbol[transaction.to_currency];
                            const feeCurrency = transaction.fee_currency;

                            const formattedFee = hasAtLeastFiveDecimalPlaces(
                                fee,
                            )
                                ? (formatCash(
                                      currencyNameToSymbol[feeCurrency],
                                      fee,
                                      true,
                                      4,
                                  ) as string)
                                : (formatCash(
                                      currencyNameToSymbol[feeCurrency],
                                      fee,
                                  ) as string);

                            const fromAmount =
                                transaction.from_currency_has_minor
                                    ? Number(transaction.from_amount) / 100
                                    : Number(transaction.from_amount);

                            const toAmount = transaction.to_currency_has_minor
                                ? Number(transaction.to_amount) / 100
                                : Number(transaction.to_amount);

                            const amount = isCredit ? toAmount : fromAmount;

                            const formattedAmount = formatCash("", amount);

                            const currency = isCredit
                                ? toCurrency
                                : fromCurrency;

                            const formattedDate = formatDateAsText(
                                transaction.created_at,
                            );
                            const formattedTime = formatToHumanTime(
                                transaction.created_at,
                            );
                            return {
                                id: transaction.id,
                                category: isCredit ? "Inflow" : "Outflow",
                                transactionType: capitalizeFirstLetter(
                                    transaction.transaction_type,
                                ),
                                reference: transaction.reference,
                                amount: `${isCredit ? "+" : "-"}${currency}${formattedAmount}`,
                                status: transaction.status
                                    .toLowerCase()
                                    .includes("pending")
                                    ? "processing"
                                    : transaction.status,
                                fee: formattedFee,
                                dateCreated: `${formattedDate}*${formattedTime}`,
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
            }),
            fetchOneTransaction: build.query<
                FormattedTransactionResponse,
                { id: string }
            >({
                query: ({ id }) => ({
                    method: "GET",
                    url: `/transaction/${id}`,
                }),
                transformResponse: (response: fetchTransactionResponse) => {
                    const isCredit = response.data.mode === "credit";
                    const rateCurrency = response.data.exchange_rate_currency;
                    let exchangeRate = response.data.exchange_rate || 0;
                    let formattedRateText = "";

                    exchangeRate =
                        rateCurrency === "NGN"
                            ? exchangeRate / 100
                            : exchangeRate;

                    // if (exchangeRate < 1) {
                    //     formattedRateText = `${formatCash("", 1 / exchangeRate)} ${response.data.from_currency} = 1 ${response.data.to_currency}`;
                    // } else {
                    //     formattedRateText = `1 ${response.data.from_currency} = ${formatCash("", exchangeRate)} ${response.data.to_currency}`;

                    // }

                    formattedRateText =
                        response.data.to_currency === rateCurrency
                            ? `1 ${response.data.from_currency} = ${formatCash("", exchangeRate)} ${response.data.to_currency}`
                            : `${formatCash("", exchangeRate)} ${response.data.from_currency} = 1 ${response.data.to_currency}`;
                    const formattedExchangeRate = formatCash(
                        currencyNameToSymbol[rateCurrency],
                        exchangeRate,
                    ) as string;
                    let fee = response.data.fee || 0;
                    fee = response.data.fee_currency_has_minor
                        ? fee / 100
                        : fee;
                    const feeCurrency =
                        response.data.fee_currency ||
                        response.data.from_currency;
                    const toCurrency = response.data.to_currency;
                    const fromCurrency = response.data.from_currency;

                    const currency = isCredit ? toCurrency : fromCurrency;

                    const formattedFee = hasAtLeastFiveDecimalPlaces(fee)
                        ? (formatCash(
                              currencyNameToSymbol[feeCurrency],
                              fee,
                              true,
                              4,
                          ) as string)
                        : (formatCash(
                              currencyNameToSymbol[feeCurrency],
                              fee,
                          ) as string);

                    const totalAmount =
                        Number(response.data.from_amount) +
                        (response.data.fee || 0);

                    const totalDebited = response.data.from_currency_has_minor
                        ? totalAmount / 100
                        : totalAmount;

                    const total_debited = formatCash(
                        currencyNameToSymbol[feeCurrency],
                        totalDebited,
                    ) as string;

                    const fromAmount = response.data.from_currency_has_minor
                        ? Number(response.data.from_amount) / 100
                        : Number(response.data.from_amount);

                    const from_amount = formatCash(
                        currencyNameToSymbol[currency],
                        fromAmount,
                    ) as string;

                    const toAmount = response.data.to_currency_has_minor
                        ? Number(response.data.to_amount) / 100
                        : Number(response.data.to_amount);

                    const to_amount = formatCash(
                        currencyNameToSymbol[response.data.to_currency],
                        toAmount,
                    ) as string;

                    const formattedTime = formatToHumanTime(
                        response.data.created_at,
                    );

                    const formattedDate = formatDateAsText(
                        response.data.created_at,
                    );

                    const formattedCompletedTime = response.data.completed_at
                        ? formatToHumanTime(response.data.completed_at)
                        : "";

                    const formattedCompletedDate = response.data.completed_at
                        ? formatDateAsText(response.data.completed_at)
                        : "";

                    const total = isCredit ? toAmount : fromAmount + fee;
                    const amount = isCredit ? toAmount : fromAmount;

                    const formattedTransactionAmount = formatCash(
                        currencyNameToSymbol[currency],
                        amount,
                    ) as string;

                    const formattedTotal = formatCash(
                        currencyNameToSymbol[currency],
                        total,
                    ) as string;

                    const formattedTransaction = {
                        ...response.data,
                        status: response.data.status,
                        transaction_type: response.data.transaction_type,
                        payment_method: response.data.payment_method
                            ? response.data.payment_method?.toUpperCase()
                            : "N/A",
                        fee: formattedFee,
                        total_debited: formattedTotal,
                        transactionAmount: formattedTransactionAmount,
                        from_amount,
                        to_amount,
                        exchange_rate: formattedRateText,
                        currencyPair: `${response.data.from_currency} -> ${response.data.to_currency}`,
                        created_at: `${formattedDate}*${formattedTime}`,
                        completed_at: `${formattedCompletedDate}*${formattedCompletedTime}`,
                    };

                    return {
                        message: response.message,
                        status: response.status,
                        data: formattedTransaction,
                    };
                },
                providesTags: ["Transactions"],
            }),
            fetchTransactionsAnalytics: build.query<
                FormattedTransactionAnalyticsResponse,
                { currency?: string; filter?: GenericObject }
            >({
                query: ({ filter, currency = "" }) => {
                    let filterQuery = "";

                    const trimmedFilterQuery = filter
                        ? removeEmptyObjectKeys(filter)
                        : {};

                    if (
                        trimmedFilterQuery &&
                        Object.keys(trimmedFilterQuery).length > 0
                    ) {
                        filterQuery = formFilterQuery(trimmedFilterQuery);
                    }

                    const url =
                        filterQuery.length > 0
                            ? `/transaction/analytics?currency=${currency}&${filterQuery}`
                            : `/transaction/analytics`;
                    return {
                        method: "GET",
                        url,
                    };
                },
                providesTags: ["Transactions"],
                transformResponse: (
                    response: FetchTransactionAnalyticsResponse,
                ) => {
                    const isNaira = response.data.currency === "NGN";
                    const inflows = isNaira
                        ? response.data.total_inflows / 100
                        : response.data.total_inflows;

                    const outflows = isNaira
                        ? response.data.total_outflows / 100
                        : response.data.total_outflows;

                    const fees = isNaira
                        ? response.data.total_fees / 100
                        : response.data.total_fees;
                    return {
                        data: {
                            total_inflows: `${formatCash(currencyNameToSymbol[response.data.currency], inflows)}`,
                            total_outflows: `${formatCash(currencyNameToSymbol[response.data.currency], outflows)}`,
                            total_fees: `${formatCash(currencyNameToSymbol[response.data.currency], fees)}`,
                            number_of_transactions:
                                response.data.number_of_transactions.toString(),
                            currency: response.data.currency,
                        },
                    };
                },
            }),
            downloadTransactionReceipt: build.query<
                FetchTransactionReceiptResponse,
                { id: string }
            >({
                query: data => ({
                    method: "GET",
                    url: `/transaction/${data.id}/receipt`,
                }),
                providesTags: ["Transactions"],
            }),
        }),
    });

export const {
    useFetchTransactionsQuery,
    useFetchOneTransactionQuery,
    useFetchTransactionsAnalyticsQuery,
    useLazyDownloadTransactionReceiptQuery,
} = transactionsAPISlice;
