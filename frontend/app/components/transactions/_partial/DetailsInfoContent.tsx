import React from "react";
import { Skeleton } from "@/components/ui/skeleton";
import InfoSummaryCard from "@/components/ui/info-summary/InfoSummaryCard";
import InfoSummary from "@/components/ui/info-summary/InfoSummary";
import Link from "next/link";
import { truncateText } from "@/lib/utils";
import PreviewKybDoc from "@/components/kyb/preview-kyb-doc/PreviewKybDoc";
import { useAppSelector } from "@/redux/hook";
import { getCurrencyDetails } from "@/redux/settings/settingsSlice";

import { TransactionDetailsProps, TRANSACTION_TYPES } from "./types";
import { 
    isCryptoCurrency, 
    isTransactionType, 
    isFXTransaction, 
    formatDateTime,
} from "./utils";
import TransactionHeader from "./TransactionHeader";
import SenderInformation from "./SenderInformation";
import BeneficiaryInformation from "./BeneficiaryInformation";

const DetailsInfoContent: React.FC<TransactionDetailsProps> = ({ isFetching, transaction }) => {
    const currencySettings = useAppSelector(getCurrencyDetails);
    
    // Early return for loading state
    if (isFetching || !transaction) {
        return (
            <section className="flex w-full flex-col gap-[24px]">
                <Skeleton className="!h-[88px] w-full md:w-[446px]" />
                <div className="flex h-auto w-full flex-col gap-[24px] md:flex-row">
                    <div className="h-auto w-full md:w-[50%]">
                        <Skeleton className="h-[150px] w-full" />
                    </div>
                    <div className="flex h-auto w-full flex-col gap-[24px] md:w-[50%]">
                        <Skeleton className="h-[100px] w-full" />
                        <Skeleton className="h-[200px] w-full" />
                    </div>
                </div>
            </section>
        );
    }

    // Extract transaction data
    const { data } = transaction;
    const {
        transaction_type: transactionType = "",
        mode: transactionMode = "",
        status: transactionStatus = "",
        invoice_url: invoiceUrl = "",
        fromCurrency = "",
        toCurrency = "",
        feeCurrency = "",
        transactionAmount = "",
        to_account_name: toAccountName,
        reference = "",
        total_debited: totalDebited = "",
        to_amount: toAmount = "",
        created_at: createdAt = "",
        completed_at: completedAt = "",
        fee = "",
        currencyPair = "",
        exchange_rate: exchangeRate = "",
        payment_method: paymentMethod = "",
        narration = "",
        to_currency: toCurrencyRaw = "",
        hash_url: hashUrl,
        from_currency: fromCurrencyRaw = "",
        from_network: fromNetwork,
        from_address: fromAddress,
        from_account_name: fromAccountName,
        from_account_number: fromAccountNumber,
        from_bank_name: fromBankName,
        to_network: toNetwork,
        to_address: toAddress,
        to_account_number: toAccountNumber,
        to_bank_name: toBankName,
        routing_number: routingNumber,
    } = data;
    
    const isCredit = transactionMode.toLowerCase() === "credit";
    const isFX = isFXTransaction(transactionType);
    const displayCurrency = isCredit ? toCurrency : fromCurrency;
    const currencySign = currencySettings[displayCurrency]?.sign || "";
    
    const { date: createdDate, time: createdTime } = formatDateTime(createdAt);
    const { date: completedDate, time: completedTime } = formatDateTime(completedAt);

    return (
        <section className="flex w-full flex-col gap-[24px]">
            <TransactionHeader
                isCredit={isCredit}
                transactionAmount={transactionAmount}
                currencySign={currencySign}
                toAccountName={toAccountName}
                status={transactionStatus}
            />

            <div className="flex h-auto w-full flex-col gap-[24px] md:flex-row">
                <div className="h-auto w-full md:w-[50%]">
                    <InfoSummaryCard heading="Transaction Information">
                        <InfoSummary
                            heading="Reference"
                            value={reference}
                            isCopy
                        />
                        <InfoSummary
                            heading={`Total ${isCredit ? "Credited" : "Debited"}`}
                            value={`${currencySign}${totalDebited}`}
                        />
                        {isFX && (
                            <InfoSummary
                                heading={`${isTransactionType(transactionType, TRANSACTION_TYPES.CURRENCY_SWAP) ? "Swapped to" : "Sent to beneficiary"}`}
                                value={`${currencySettings[toCurrency]?.sign || ""}${toAmount}`}
                            />
                        )}
                        <InfoSummary
                            heading="Created at"
                            value={`${createdDate}, ${createdTime}`}
                            isLengthy={false}
                        />
                        <InfoSummary
                            heading="Completed at"
                            value={`${completedDate}, ${completedTime}`}
                            isLengthy={false}
                        />
                        <InfoSummary
                            heading="Fees"
                            value={`${currencySettings[feeCurrency]?.sign || ""}${fee}`}
                            isLengthy={false}
                        />
                        <InfoSummary
                            heading="Transaction Type"
                            value={transactionType}
                            isLengthy={false}
                        />
                        {isFX && (
                            <>
                                <InfoSummary
                                    heading="Currency"
                                    value={currencyPair}
                                    isLengthy={false}
                                />
                                <InfoSummary
                                    heading="Exchange Rate"
                                    value={exchangeRate}
                                    isLengthy={false}
                                />
                            </>
                        )}
                        <InfoSummary
                            heading="Payment Method"
                            value={paymentMethod}
                            isLengthy={false}
                        />
                        <InfoSummary
                            heading="Remarks"
                            value={narration}
                            isLengthy={false}
                        />

                        {invoiceUrl && (
                            <PreviewKybDoc
                                name="Invoice"
                                value={invoiceUrl}
                                documentType={""}
                                uploadSignoffStatus={false}
                            />
                        )}

                        {isCryptoCurrency(toCurrencyRaw) && hashUrl && (
                            <div className="flex w-full items-center justify-between">
                                <h2 className="m-0 text-[14px] font-normal text-[#535862]">
                                    Hash URL
                                </h2>
                                <Link
                                    href={hashUrl}
                                    className="m-0 line-clamp-2 flex items-center gap-[5px] text-[14px] font-medium text-wrap text-[#181D27] underline md:gap-[7px] dark:text-[#fff]"
                                    target="_blank"
                                >
                                    {truncateText(hashUrl, 30)}
                                </Link>
                            </div>
                        )}
                    </InfoSummaryCard>
                </div>

                <div className="flex h-auto w-full flex-col gap-[24px] md:w-[50%]">
                    <SenderInformation
                        transactionType={transactionType}
                        fromCurrency={fromCurrencyRaw}
                        fromNetwork={fromNetwork}
                        fromAddress={fromAddress}
                        fromAccountName={fromAccountName}
                        fromAccountNumber={fromAccountNumber}
                        fromBankName={fromBankName}
                    />
                    
                    <BeneficiaryInformation
                        transactionType={transactionType}
                        toCurrency={toCurrencyRaw}
                        toNetwork={toNetwork}
                        toAddress={toAddress}
                        toAccountName={toAccountName}
                        toAccountNumber={toAccountNumber}
                        toBankName={toBankName}
                        routingNumber={routingNumber}
                    />
                </div>
            </div>
        </section>
    );
};

export default DetailsInfoContent;
