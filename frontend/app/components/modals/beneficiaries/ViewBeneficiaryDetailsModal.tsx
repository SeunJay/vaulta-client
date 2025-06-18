import React from "react";
import {
    Sheet,
    SheetContent,
    SheetDescription,
    SheetHeader,
    SheetTitle,
} from "@/components/ui/sheet";
import { X } from "lucide-react";
import InfoSummaryCard from "@/components/ui/info-summary/InfoSummaryCard";
import InfoSummary from "@/components/ui/info-summary/InfoSummary";
import { FormattedBeneficiary } from "@/apiSlices/beneficiary/beneficiaryAPI.types";

export interface Props {
    isOpen: boolean;
    handleModalVisibility: (status: boolean) => void;
    currencyCode: string;
    beneficiary: FormattedBeneficiary | null;
}

const ViewBeneficiaryDetailsModal = ({
    isOpen,
    handleModalVisibility,
    currencyCode,
    beneficiary,
}: Props) => {
    if (!isOpen) return;
    const isCrypto = currencyCode === "USDT" || currencyCode === "USDC";

    const accountName = beneficiary?.account_name
        ? beneficiary?.account_name.split("*")[0]
        : "";

    return (
        <Sheet open={isOpen} onOpenChange={handleModalVisibility}>
            <SheetContent
                side="right"
                className="mx-auto h-screen w-[95%] !gap-0 pb-[30px] md:max-w-[480px] [&>button:first-of-type]:hidden"
            >
                <SheetHeader>
                    <div className="flex items-center justify-between">
                        <SheetTitle>Beneficiary Details</SheetTitle>
                        <SheetDescription></SheetDescription>

                        <button
                            className="hover:bg-muted focus:ring-ring absolute top-1.5 right-1.5 z-100 rounded-md p-2 focus:outline-none"
                            aria-label="Close"
                            onClick={() => {
                                handleModalVisibility(false);
                            }}
                        >
                            <X
                                className="text-muted-foreground h-5 w-5"
                                size={1}
                            />
                        </button>
                    </div>
                </SheetHeader>
                <section className="no-scrollbar mt-[20px] flex flex-col gap-[20px] overflow-y-auto px-[15px] pb-[20px] md:px-[24px]">
                    <InfoSummaryCard heading="Transfer Details">
                        {!isCrypto && (
                            <InfoSummary
                                heading="Account Name"
                                value={accountName}
                                isCopy
                            />
                        )}

                        {!isCrypto && (
                            <InfoSummary
                                heading="Country"
                                value={beneficiary?.country || ""}
                            />
                        )}

                        {!isCrypto && (
                            <InfoSummary
                                heading="Country"
                                value={beneficiary?.currency || ""}
                            />
                        )}

                        {isCrypto && (
                            <InfoSummary
                                heading="Asset"
                                value={beneficiary?.currency || ""}
                            />
                        )}

                        {isCrypto && (
                            <InfoSummary
                                heading="Network"
                                value={beneficiary?.network || ""}
                            />
                        )}

                        {isCrypto && (
                            <InfoSummary
                                heading="Wallet Address"
                                value={beneficiary?.account_number || ""}
                                isCopy
                            />
                        )}
                    </InfoSummaryCard>
                    {!isCrypto && (
                        <InfoSummaryCard heading="Bank Details">
                            <InfoSummary
                                heading="Payment Method"
                                value={beneficiary?.payment_method || ""}
                                isCopy
                            />
                            <InfoSummary
                                heading="Account Number"
                                value={beneficiary?.account_number || ""}
                            />
                            <InfoSummary
                                heading="Bank Name"
                                value={beneficiary?.bank_name || ""}
                            />
                        </InfoSummaryCard>
                    )}
                </section>
            </SheetContent>
        </Sheet>
    );
};

export default ViewBeneficiaryDetailsModal;
