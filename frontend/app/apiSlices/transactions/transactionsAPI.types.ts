import { BaseAPIResponse, GenericObject } from "@/types";

export interface AllTransactionsParams {
    cursor?: string;
    limit?: number;
    searchTerm?: string;
    filter?: GenericObject;
}

interface Transaction {
    business_id: string;
    channel: string;
    created_at: string;
    destination: null;
    fee_breakdown: { data: null };
    fee_currency: string;
    from_address: string;
    from_amount: string;
    from_currency: string;
    from_network: string;
    id: string;
    mode: string;
    fee: number;
    narration: string;
    reference: string;
    source: string;
    source_id: string;
    status: string;
    to_address: string;
    to_amount: string;
    to_currency: string;
    to_network: string;
    transaction_type: string;
    txn_hash: string;
    updated_at: string;
    to_currency_has_minor: boolean;
    from_currency_has_minor: boolean;
    fee_currency_has_minor: boolean;
}

export interface fetchTransactionsResponse extends BaseAPIResponse {
    data: {
        transactions: Transaction[];
        pageInfo: {
            totalCount: number;
            page: number;
            hasNextPage: boolean;
            next_cursor: "";
            previous_cursor: "";
        };
    };
}

export interface FormattedAllTransaction {
    id: string;
    category: string;
    transactionType: string;
    reference: string;
    from_currency: string;
    to_currency: string;
    amount: string;
    status: string;
    fee: string;
    feeCurrency: string;
    dateCreated: string;
    dateCompleted: string;
}

export interface FormattedTransactionsResponse {
    transactions: FormattedAllTransaction[];
    pageInfo: {
        totalCount: number;
        page: number;
        hasNextPage: boolean;
        next_cursor: "";
        previous_cursor: "";
    };
}

export interface fetchTransactionResponse extends BaseAPIResponse {
    data: {
        business_id: string;
        channel: string;
        created_at: string;
        destination: null;
        fee_breakdown: { data: null };
        fee_currency: string;
        from_address: string;
        from_amount: string;
        from_currency: string;
        from_network: string;
        id: string;
        mode: string;
        fee: number;
        narration: string;
        reference: string;
        source: string;
        source_id: string;
        status: string;
        to_address: string;
        to_amount: string;
        to_currency: string;
        to_network: string;
        transaction_type: string;
        payment_method: string;
        routing_number: string;
        txn_hash: string;
        updated_at: string;
        completed_at: string;
        from_account_name: string;
        from_account_number: string;
        from_bank_name: string;
        to_account_name: string;
        to_account_number: string;
        to_currency_has_minor: boolean;
        to_bank_name: string;
        hash_url: string;
        invoice_url: string;
        exchange_rate: number;
        exchange_rate_currency: string;
        from_currency_has_minor: boolean;
        fee_currency_has_minor: boolean;
    };
}

export interface TransactionDetails {
    id: string;
    business_id: string;
    channel: string;
    created_at: string;
    destination: null;
    fee_breakdown: { data: null };
    fee_currency: string;
    from_address: string;
    from_amount: string;
    from_currency: string;
    from_network: string;
    mode: string;
    fee: string;
    narration: string;
    reference: string;
    source: string;
    source_id: string;
    status: string;
    to_address: string;
    to_amount: string;
    to_currency: string;
    to_network: string;
    transaction_type: string;
    txn_hash: string;
}

export interface FormattedTransactionResponse extends BaseAPIResponse {
    data: {
        id: string;
        business_id: string;
        channel: string;
        created_at: string;
        destination: null;
        fee_breakdown: { data: null };
        fee_currency: string;
        from_address: string;
        from_amount: string;
        from_currency: string;
        from_network: string;
        mode: string;
        fee: string;
        feeCurrency: string;
        total_debited: string;
        narration: string;
        reference: string;
        source: string;
        source_id: string;
        status: string;
        to_address: string;
        payment_method: string;
        transactionAmount: string;
        to_amount: string;
        to_currency: string;
        to_network: string;
        hash_url: string;
        transaction_type: string;
        txn_hash: string;
        from_account_name: string;
        from_account_number: string;
        from_bank_name: string;
        routing_number: string;
        to_account_name: string;
        to_account_number: string;
        invoice_url?: string;
        to_bank_name: string;
        exchange_rate: string;
        currencyPair: string;
        completed_at: string;
        toCurrency: string;
        fromCurrency: string;
    };
}

export interface FetchTransactionAnalyticsResponse extends BaseAPIResponse {
    data: {
        total_inflows: number;
        total_outflows: number;
        total_fees: number;
        number_of_transactions: number;
        currency: string;
    };
}

export interface FormattedTransactionAnalyticsResponse {
    data: {
        total_inflows: string;
        total_outflows: string;
        total_fees: string;
        number_of_transactions: string;
        currency: string;
    };
}

export interface FetchTransactionReceiptResponse extends BaseAPIResponse {
    data: {
        receipt: string;
    };
}
