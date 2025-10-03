import { FormattedAccountResponse } from "@/apiSlices/accounts/accountsAPI.types";

export type InfoField = {
    heading: string;
    value: string;
    isCopy?: boolean;
};

export const skeletonHeights: Record<string, string> = {
    NGN: "h-[150px]",
    USD: "h-[250px]",
    GBP: "h-[250px]",
    EUR: "h-[250px]",
    USDC: "h-[200px]",
    USDT: "h-[200px]",
    default: "h-[150px]",
};

export const currencyFields: Record<
    string,
    (data: FormattedAccountResponse | undefined) => InfoField[]
> = {
    NGN: data => [
        {
            heading: "Account Name",
            value: data?.data.account_name ?? "",
            isCopy: true,
        },
        { heading: "Bank Name", value: data?.data.details?.bank_name ?? "" },
        {
            heading: "Account Number",
            value: data?.data.details?.account_number ?? "",
            isCopy: true,
        },
    ],
    USD: data => [
        {
            heading: "Account Name",
            value: data?.data.account_name ?? "",
            isCopy: true,
        },
        { heading: "Bank Name", value: data?.data.details?.bank_name ?? "" },
        {
            heading: "Account Number",
            value: data?.data.details?.account_number ?? "",
            isCopy: true,
        },
        {
            heading: "Account Type",
            value: data?.data.details?.account_type ?? "",
        },
        { heading: "Routing Number", value: "121000248", isCopy: true },
        { heading: "Swift Code", value: "WFBIUS6S", isCopy: true },
        {
            heading: "Bank Address",
            value: data?.data.details?.bank_address ?? "",
        },
    ],
    GBP: data => [
        {
            heading: "Account Name",
            value: data?.data.account_name ?? "",
            isCopy: true,
        },
        { heading: "Bank Name", value: data?.data.details?.bank_name ?? "" },
        {
            heading: "Account Number",
            value: data?.data.details?.account_number ?? "",
            isCopy: true,
        },
        {
            heading: "Virtual IBAN",
            value: "GB29BUKB20000012345678",
            isCopy: true,
        },
        { heading: "Sort Code", value: "121000248", isCopy: true },
        { heading: "BIC", value: "1234567899", isCopy: true },
        {
            heading: "Bank Address",
            value: data?.data.details?.bank_address ?? "",
        },
    ],
    EUR: data => [
        {
            heading: "Account Name",
            value: data?.data.account_name ?? "",
            isCopy: true,
        },
        { heading: "Bank Name", value: data?.data.details?.bank_name ?? "" },
        {
            heading: "Account Number",
            value: data?.data.details?.account_number ?? "",
            isCopy: true,
        },
        {
            heading: "Virtual IBAN",
            value: "GB29BUKB20000012345678",
            isCopy: true,
        },
        { heading: "Sort Code", value: "121000248", isCopy: true },
        { heading: "BIC", value: "1234567899", isCopy: true },
        {
            heading: "Bank Address",
            value: data?.data.details?.bank_address ?? "",
        },
    ],
    USDC: data => [
        { heading: "Network", value: data?.data.network ?? "" },
        { heading: "Token Type", value: data?.data.currency ?? "" },
        {
            heading: "Wallet Address",
            value: data?.data.wallet_address ?? "",
            isCopy: true,
        },
    ],
    USDT: data => [
        { heading: "Network", value: data?.data.network ?? "" },
        { heading: "Token Type", value: data?.data.currency ?? "" },
        {
            heading: "Wallet Address",
            value: data?.data.wallet_address ?? "",
            isCopy: true,
        },
    ],
};
