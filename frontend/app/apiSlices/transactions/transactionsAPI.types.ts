import { BaseAPIResponse } from "@/types";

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
}

export interface fetchTransactionsResponse extends BaseAPIResponse {
    data: {
        transactions: Transaction[];
        pageInfo: {
            totalCount: number;
            page: number;
            hasNextPage: number;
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
    amount: string;
    status: string;
    fee: string;
    dateCreated: string;
    dateCompleted: string;
}

export interface FormattedTransactionsResponse {
    transactions: FormattedAllTransaction[];
    pageInfo: {
        totalCount: number;
        page: number;
        hasNextPage: number;
        next_cursor: "";
        previous_cursor: "";
    };
}
