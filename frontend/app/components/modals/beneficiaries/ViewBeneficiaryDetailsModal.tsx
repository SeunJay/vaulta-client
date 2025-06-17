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
import { Skeleton } from "@/components/ui/skeleton";
import { useFetchSingleBeneficiaryQuery } from "@/apiSlices/beneficiary/beneficiaryAPISlice";

export interface Props {
    isOpen: boolean;
    handleModalVisibility: (status: boolean) => void;
    beneficiaryId: string;
    currencyCode: string;
}

const ViewBeneficiaryDetailsModal = ({
    isOpen,
    handleModalVisibility,
    beneficiaryId,
    currencyCode,
}: Props) => {
    if (!isOpen) return;

    const { data, isFetching } = useFetchSingleBeneficiaryQuery(
        {
            id: beneficiaryId,
        },
        {
            skip: !isOpen,
        },
    );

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
                    {isFetching || data === undefined ? (
                        <Skeleton className="h-[150px] w-full" />
                    ) : (
                        <InfoSummaryCard heading="Transfer Details">
                            <InfoSummary
                                heading="Account Name"
                                value={data.beneficiary.account_name}
                                isCopy
                            />
                            <InfoSummary
                                heading="Country"
                                value={data.beneficiary.country}
                            />
                            <InfoSummary
                                heading="Currency"
                                value={data.beneficiary.currency}
                            />
                        </InfoSummaryCard>
                    )}

                    {isFetching || data === undefined ? (
                        <Skeleton className="h-[150px] w-full" />
                    ) : (
                        <InfoSummaryCard heading="Bank Details">
                            <InfoSummary
                                heading="Payment Method"
                                value={data.beneficiary.payment_method}
                                isCopy
                            />
                            <InfoSummary
                                heading="Account Number"
                                value={data.beneficiary.account_number}
                            />
                            <InfoSummary
                                heading="Bank Name"
                                value={data.beneficiary.bank_name}
                            />
                        </InfoSummaryCard>
                    )}
                </section>
            </SheetContent>
        </Sheet>
    );
};

export default ViewBeneficiaryDetailsModal;
