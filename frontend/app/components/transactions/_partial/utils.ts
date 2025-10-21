import { CRYPTO_CURRENCIES, TRANSACTION_TYPES } from "./types";

export const isCryptoCurrency = (currency: string): boolean => {
    return CRYPTO_CURRENCIES.includes(currency as any);
};

export const isTransactionType = (type: string, targetType: string): boolean => {
    return type.toLowerCase() === targetType;
};

export const isFXTransaction = (transactionType: string): boolean => {
    return isTransactionType(transactionType, TRANSACTION_TYPES.CURRENCY_SWAP) ||
           isTransactionType(transactionType, TRANSACTION_TYPES.INSTANT_FX);
};

export const formatDateTime = (dateTimeString: string): { date: string; time: string } => {
    const [date, time] = dateTimeString.split("*");
    return { date: date || "", time: time || "" };
};

export const formatDisplayValue = (value: string | undefined, fallback = ""): string => {
    return value || fallback;
};

export const shouldShowField = (value: string | undefined): boolean => {
    return value !== undefined && value !== "" && value !== "N/A";
};