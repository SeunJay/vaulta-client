import React, { useState } from "react";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import InfoSummaryCard from "@/components/ui/info-summary/InfoSummaryCard";
import { Check } from "lucide-react";
import SmallCopyIcon from "@/components/svg_components/SmallCopyIcon";

interface Props {
    isOpen: boolean;
    currencyCode: string;
    handleModalVisibility: (status: boolean) => void;
}

interface InfoSummaryProps {
    heading: string;
    value: string;
    isCopy?: boolean;
}

const InfoSummary = ({ heading, value, isCopy }: InfoSummaryProps) => {
    const [isCopied, setIsCopied] = useState(false);

    const handleCopy = async (textToCopy: string) => {
        try {
            await navigator.clipboard.writeText(textToCopy);
            setIsCopied(true);

            setTimeout(() => setIsCopied(false), 1500); // reset copied message
        } catch (err) {
            console.error("Failed to copy: ", err);
        }
    };
    return (
        <div className="flex w-full items-center justify-between">
            <h2 className="m-0 text-[14px] font-normal text-[#535862]">
                {heading}
            </h2>
            <h2 className="m-0 flex items-center gap-[5px] text-[14px] font-medium text-wrap text-[#181D27] md:gap-[7px] dark:text-[#fff]">
                {value}
                {isCopy && (
                    <button
                        className="cursor-pointer"
                        onClick={() => handleCopy(value)}
                    >
                        {isCopied ? (
                            <Check color="#067647" size={15} />
                        ) : (
                            <SmallCopyIcon />
                        )}
                    </button>
                )}
            </h2>
        </div>
    );
};

const ViewAccountModal = ({
    currencyCode,
    isOpen,
    handleModalVisibility,
}: Props) => {
    return (
        <Dialog open={isOpen} onOpenChange={() => handleModalVisibility(false)}>
            <DialogContent className="w-[95%] gap-[18px] overflow-hidden p-3 pb-[25px] md:p-6 dark:border dark:border-[#373A41]">
                <DialogHeader className="flex flex-col !items-start gap-[16px]">
                    <div className="flex flex-col gap-[4px]">
                        <DialogTitle className="m-0 text-[16px] leading-[24px] font-semibold text-[#181D27] dark:text-[#fff]">
                            View Details
                        </DialogTitle>

                        <DialogDescription className="m-0 text-[14px] leading-[20px] font-normal text-[#535862] dark:text-[#76797f]"></DialogDescription>
                    </div>
                </DialogHeader>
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
                        <InfoSummary
                            heading="Swift Code"
                            value="WFBIUS6S"
                            isCopy
                        />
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
                        <InfoSummary
                            heading="Sort code"
                            value="121000248"
                            isCopy
                        />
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
                        <InfoSummary
                            heading="Network"
                            value="Ethereum (ERC-20)"
                        />
                        <InfoSummary heading="Token Type" value="USDT" />
                        <InfoSummary
                            heading="Wallet Address"
                            value="TPM8vF2WysK7P3iFc1KZKVuP8S6kXXqYvG"
                            isCopy
                        />
                    </InfoSummaryCard>
                ) : null}
            </DialogContent>
        </Dialog>
    );
};

export default ViewAccountModal;
