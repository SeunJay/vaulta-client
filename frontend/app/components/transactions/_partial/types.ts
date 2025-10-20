import { FormattedTransactionResponse } from "@/apiSlices/transactions/transactionsAPI.types";

export interface TransactionDetailsProps {
    isFetching: boolean;
    transaction: FormattedTransactionResponse | undefined;
}

export interface AccountInfoProps {
    currency: string;
    accountName?: string;
    accountNumber?: string;
    bankName?: string;
    network?: string;
    address?: string;
    routingNumber?: string;
    isCrypto?: boolean;
}

export interface TransactionHeaderProps {
    isCredit: boolean;
    transactionAmount: string;
    currencySign: string;
    toAccountName?: string;
    status: string;
}

export const CRYPTO_CURRENCIES = ["USDT", "USDC"] as const;
export const TRANSACTION_TYPES = {
    PAYOUT: "payout",
    WALLET_FUND: "wallet fund",
    ACCOUNT_FUND: "account fund",
    CURRENCY_SWAP: "currency swap",
    INSTANT_FX: "instant fx",
} as const;

export type CryptoCurrency = typeof CRYPTO_CURRENCIES[number];
export type TransactionType = typeof TRANSACTION_TYPES[keyof typeof TRANSACTION_TYPES];