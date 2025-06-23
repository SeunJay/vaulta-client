import React from "react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import InfoSummaryCard from "@/components/ui/info-summary/InfoSummaryCard";
import InfoSummary from "@/components/ui/info-summary/InfoSummary";
import { useFetchOneCryptoWalletQuery } from "@/apiSlices/crypto-wallet/cryptoWalletAPISlice";
import { useFetchOneAccountQuery } from "@/apiSlices/accounts/accountAPISlice";

interface Props {
    id: string;
    currencyCode: string;
    handleModalVisibility: (status: boolean) => void;
}

const cryptoAssets = ["USDT", "USDC"];

const BankTransferForm = ({
    id,
    currencyCode,
    handleModalVisibility,
}: Props) => {
    const { data, isFetching } = cryptoAssets.includes(currencyCode)
        ? useFetchOneCryptoWalletQuery({ id })
        : useFetchOneAccountQuery({ id });

    return (
        <section className="mt-[20px] flex w-full flex-col gap-[20px]">
            {currencyCode === "NGN" && (
                <>
                    {isFetching && data === undefined ? (
                        <Skeleton className="h-[150px] w-full" />
                    ) : (
                        <InfoSummaryCard heading=" Account Information">
                            <InfoSummary
                                heading="Account Name"
                                value={data?.data.account_name ?? ""}
                                isCopy
                            />
                            <InfoSummary
                                heading="Bank Name"
                                value={data?.data.details?.bank_name ?? ""}
                            />
                            <InfoSummary
                                heading="Account Number"
                                value={data?.data.details?.account_number ?? ""}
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
                                value={data?.data.account_name ?? ""}
                                isCopy
                            />
                            <InfoSummary
                                heading="Bank Name"
                                value={data?.data.details?.bank_name ?? ""}
                            />
                            <InfoSummary
                                heading="Account Number"
                                value={data?.data.details?.account_number ?? ""}
                                isCopy
                            />
                            <InfoSummary
                                heading="Account Type"
                                value={data?.data.details?.account_type ?? ""}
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
                                value={data?.data.details?.bank_address ?? ""}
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
                                value={data?.data.account_name ?? ""}
                                isCopy
                            />
                            <InfoSummary
                                heading="Bank Name"
                                value={data?.data.details?.bank_name ?? ""}
                            />
                            <InfoSummary
                                heading="Account Number"
                                value={data?.data.details?.account_number ?? ""}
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
                                value={data?.data.details?.bank_address ?? ""}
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
                        <InfoSummaryCard heading="Wallet Information">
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
            <div className="mx-auto mt-[12px] flex h-auto w-full flex-col-reverse items-center justify-between gap-4 md:flex-row md:gap-5">
                <Button
                    variant="ghost"
                    className="flex h-[50px] w-full flex-1 cursor-pointer items-center gap-2 rounded-[7px] border border-[#D5D7DA] p-0 px-[10px] py-[5px] text-right font-medium text-[#414651] md:h-[42px] dark:text-[#fff]"
                    type="button"
                    onClick={() => handleModalVisibility(false)}
                >
                    Cancel
                </Button>
                <Button
                    type="button"
                    variant={"primary"}
                    className="flex h-[50px] w-full flex-1 cursor-pointer items-center gap-2 rounded-[7px] bg-[#EAAA08] p-0 px-[10px] py-[5px] text-right font-medium text-[#fff] md:h-[42px]"
                    onClick={() => handleModalVisibility(false)}
                >
                    Done
                </Button>
            </div>
        </section>
    );
};

export default BankTransferForm;
