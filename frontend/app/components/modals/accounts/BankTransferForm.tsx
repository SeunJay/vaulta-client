import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import { Check } from "lucide-react";
import AlertCircle from "@/components/svg_components/AlertCircle";
import SmallCopyIcon from "@/components/svg_components/SmallCopyIcon";
import InfoSummaryCard from "@/components/ui/info-summary/InfoSummaryCard";
import InfoSummary from "@/components/ui/info-summary/InfoSummary";

interface Props {
    currencyCode: string;
    handleModalVisibility: (status: boolean) => void;
}

const BankTransferForm = ({ currencyCode, handleModalVisibility }: Props) => {
    return (
        <section className="mt-[20px] flex w-full flex-col gap-[20px]">
            {currencyCode === "NGN" && (
                <InfoSummaryCard heading=" Account Information">
                    <InfoSummary
                        heading="Account Name"
                        value="Tunde Dada"
                        isCopy
                    />
                    <InfoSummary heading="Bank Name" value="GTBank" />
                    <InfoSummary
                        heading="Account Number"
                        value="1234567899"
                        isCopy
                    />
                </InfoSummaryCard>
            )}
            {currencyCode === "USD" && (
                <InfoSummaryCard heading=" Account Information">
                    <InfoSummary
                        heading="Account Name"
                        value="Tunde Dada"
                        isCopy
                    />
                    <InfoSummary heading="Bank Name" value="GTBank" />
                    <InfoSummary
                        heading="Account Number"
                        value="1234567899"
                        isCopy
                    />
                    <InfoSummary heading="Account Type" value="Savings" />
                    <InfoSummary
                        heading="Routing Number"
                        value="121000248"
                        isCopy
                    />
                    <InfoSummary heading="Swift Code" value="WFBIUS6S" isCopy />
                    <InfoSummary
                        heading="Bank Address"
                        value="1 Churchill Place, London, E14 5HP"
                    />
                </InfoSummaryCard>
            )}
            {currencyCode === "GBP" || currencyCode === "EUR" ? (
                <InfoSummaryCard heading=" Account Information">
                    <InfoSummary
                        heading="Account Name"
                        value="Tunde Dada"
                        isCopy
                    />
                    <InfoSummary heading="Bank Name" value="GTBank" />
                    <InfoSummary
                        heading="Account Number"
                        value="1234567899"
                        isCopy
                    />
                    <InfoSummary
                        heading="Virtual IBAN"
                        value="GB29BUKB20000012345678"
                        isCopy
                    />
                    <InfoSummary heading="Sort code" value="121000248" isCopy />
                    <InfoSummary heading="BIC" value="1234567899" isCopy />
                    <InfoSummary
                        heading="Bank Address"
                        value="1 Churchill Place, London, E14 5HP"
                    />
                </InfoSummaryCard>
            ) : null}

            {currencyCode === "USDC" || currencyCode === "USDT" ? (
                <InfoSummaryCard heading=" Account Information">
                    <InfoSummary
                        heading="Account Name"
                        value="Tunde Dada"
                        isCopy
                    />
                    <InfoSummary heading="Network" value="Ethereum (ERC-20)" />
                    <InfoSummary heading="Token Type" value="USDT" />
                    <InfoSummary
                        heading="Wallet Address"
                        value="TPM8vF2WysK7P3iFc1KZKVuP8S6kXXqYvG"
                        isCopy
                    />
                </InfoSummaryCard>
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
