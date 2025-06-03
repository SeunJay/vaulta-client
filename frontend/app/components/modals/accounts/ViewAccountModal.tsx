import React, { useMemo, useState } from "react";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import { Skeleton } from "@/components/ui/skeleton";
import InfoSummaryCard from "@/components/ui/info-summary/InfoSummaryCard";
import InfoSummary from "@/components/ui/info-summary/InfoSummary";
import { useFetchOneAccountQuery } from "@/apiSlices/accounts/accountAPISlice";
import { useFetchOneCryptoWalletQuery } from "@/apiSlices/crypto-wallet/cryptoWalletAPISlice";

interface Props {
    isOpen: boolean;
    id: string;
    currencyCode: string;
    handleModalVisibility: (status: boolean) => void;
}

const cryptoAssets = ["USDT", "USDC"];

const ViewAccountModal = ({
    id,
    currencyCode,
    isOpen,
    handleModalVisibility,
}: Props) => {
    const { data, isFetching } = cryptoAssets.includes(currencyCode)
        ? useFetchOneCryptoWalletQuery({ id })
        : useFetchOneAccountQuery({ id });
    // console.log(data, " response");

    const accountDetails = useMemo(() => {
        if (!data) return;

        return data.data;
    }, [data]);

    return (
        <Dialog open={isOpen} onOpenChange={() => handleModalVisibility(false)}>
            <DialogContent className="w-[95%] gap-[18px] overflow-hidden p-3 pb-[25px] md:max-w-[640px] md:p-6 dark:border dark:border-[#373A41]">
                <DialogHeader className="flex flex-col !items-start gap-[16px]">
                    <div className="flex flex-col gap-[4px]">
                        <DialogTitle className="m-0 text-[16px] leading-[24px] font-semibold text-[#181D27] dark:text-[#fff]">
                            View Details
                        </DialogTitle>

                        <DialogDescription className="m-0 text-[14px] leading-[20px] font-normal text-[#535862] dark:text-[#76797f]"></DialogDescription>
                    </div>
                </DialogHeader>
                {currencyCode === "NGN" && (
                    <>
                        {isFetching && data === undefined ? (
                            <Skeleton className="h-[150px] w-full" />
                        ) : (
                            <InfoSummaryCard heading=" Account Information">
                                <InfoSummary
                                    heading="Account Name"
                                    value={
                                        data?.data.details?.account_name ?? ""
                                    }
                                    isCopy
                                />
                                <InfoSummary
                                    heading="Bank Name"
                                    value={data?.data.details?.bank_name ?? ""}
                                />
                                <InfoSummary
                                    heading="Account Number"
                                    value={
                                        data?.data.details?.account_number ?? ""
                                    }
                                    isCopy
                                />
                            </InfoSummaryCard>
                        )}
                    </>
                )}
                {currencyCode === "USD" && (
                    <>
                        {isFetching && data === undefined ? (
                            <Skeleton className="h-[250px] w-full" />
                        ) : (
                            <InfoSummaryCard heading=" Account Information">
                                <InfoSummary
                                    heading="Account Name"
                                    value={
                                        data?.data.details?.account_name ?? ""
                                    }
                                    isCopy
                                />
                                <InfoSummary
                                    heading="Bank Name"
                                    value={data?.data.details?.bank_name ?? ""}
                                />
                                <InfoSummary
                                    heading="Account Number"
                                    value={
                                        data?.data.details?.account_number ?? ""
                                    }
                                    isCopy
                                />
                                <InfoSummary
                                    heading="Account Type"
                                    value={
                                        data?.data.details?.account_type ?? ""
                                    }
                                />
                                <InfoSummary
                                    heading="Routing Number"
                                    value="121000248"
                                    isCopy
                                />
                                <InfoSummary
                                    heading="Swift Code"
                                    value="WFBIUS6S"
                                    isCopy
                                />
                                <InfoSummary
                                    heading="Bank Address"
                                    value={
                                        data?.data.details?.bank_address ?? ""
                                    }
                                />
                            </InfoSummaryCard>
                        )}
                    </>
                )}
                {currencyCode === "GBP" || currencyCode === "EUR" ? (
                    <>
                        {isFetching && data === undefined ? (
                            <Skeleton className="h-[250px] w-full" />
                        ) : (
                            <InfoSummaryCard heading=" Account Information">
                                <InfoSummary
                                    heading="Account Name"
                                    value={
                                        data?.data.details?.account_name ?? ""
                                    }
                                    isCopy
                                />
                                <InfoSummary
                                    heading="Bank Name"
                                    value={data?.data.details?.bank_name ?? ""}
                                />
                                <InfoSummary
                                    heading="Account Number"
                                    value={
                                        data?.data.details?.account_number ?? ""
                                    }
                                    isCopy
                                />
                                <InfoSummary
                                    heading="Virtual IBAN"
                                    value="GB29BUKB20000012345678"
                                    isCopy
                                />
                                <InfoSummary
                                    heading="Sort code"
                                    value="121000248"
                                    isCopy
                                />
                                <InfoSummary
                                    heading="BIC"
                                    value="1234567899"
                                    isCopy
                                />
                                <InfoSummary
                                    heading="Bank Address"
                                    value={
                                        data?.data.details?.bank_address ?? ""
                                    }
                                />
                            </InfoSummaryCard>
                        )}
                    </>
                ) : null}

                {currencyCode === "USDC" || currencyCode === "USDT" ? (
                    <>
                        {isFetching && data === undefined ? (
                            <Skeleton className="h-[200px] w-full" />
                        ) : (
                            <InfoSummaryCard heading=" Account Information">
                                <InfoSummary
                                    heading="Account Name"
                                    value="Tunde Dada"
                                    isCopy
                                />
                                <InfoSummary
                                    heading="Network"
                                    value={data?.data.network ?? ""}
                                />
                                <InfoSummary
                                    heading="Token Type"
                                    value={data?.data.currency ?? ""}
                                />
                                <InfoSummary
                                    heading="Wallet Address"
                                    value={data?.data.wallet_address ?? ""}
                                    isCopy
                                />
                            </InfoSummaryCard>
                        )}
                    </>
                ) : null}
            </DialogContent>
        </Dialog>
    );
};

export default ViewAccountModal;
