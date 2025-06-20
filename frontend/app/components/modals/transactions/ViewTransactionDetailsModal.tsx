import React from "react";
import {
    Sheet,
    SheetContent,
    SheetDescription,
    SheetHeader,
    SheetTitle,
} from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import InfoSummaryCard from "@/components/ui/info-summary/InfoSummaryCard";
import { X } from "lucide-react";
import { useFetchOneTransactionQuery } from "@/apiSlices/transactions/transactionsAPISlice";
import { Skeleton } from "@/components/ui/skeleton";
import InfoSummary from "@/components/ui/info-summary/InfoSummary";
import {
    transactionDotClassMap,
    transactionStatusClassMap,
} from "@/components/dashboard/_partial";

export interface Props {
    isOpen: boolean;
    handleModalVisibility: (status: boolean) => void;
    transactionId: string;
}

const ViewTransactionDetailsModal = ({
    isOpen,
    handleModalVisibility,
    transactionId,
}: Props) => {
    const { data, isFetching } = useFetchOneTransactionQuery(
        {
            id: transactionId,
        },
        {
            skip: !isOpen,
        },
    );

    if (!isOpen) return null;

    return (
        <Sheet open={isOpen} onOpenChange={handleModalVisibility}>
            <SheetContent
                side="right"
                className="mx-auto h-screen w-[95%] !gap-0 pb-[30px] md:max-w-[480px] [&>button:first-of-type]:hidden"
            >
                <SheetHeader>
                    <div className="flex items-center justify-between">
                        <SheetTitle>Transaction Details</SheetTitle>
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
                        <Skeleton className="!h-[114px] w-full" />
                    ) : (
                        <div className="h-[114px] rounded-[8px] border border-[#E9EAEB] px-[16px] py-[10px] dark:border-[#45464b]">
                            <div className="flex h-full flex-col gap-[4px]">
                                <div className="flex items-center justify-between">
                                    <h2 className="m-0 text-[14px] font-normal text-[#181D27] dark:text-white">
                                        Transfer Amount
                                    </h2>

                                    <div
                                        className={`flex h-[28px] w-fit items-center justify-center gap-1.5 rounded-[30px] border px-2 py-1 text-center text-[13px] capitalize ${transactionStatusClassMap[data.data.status]}`}
                                    >
                                        <span
                                            className={`h-[7px] w-[7px] rounded-full ${transactionDotClassMap[data.data.status]}`}
                                        ></span>
                                        {data.data.status}
                                    </div>
                                </div>

                                <div className="flex flex-col gap-[4px]">
                                    <p className="m-0 text-[24px] font-bold text-[#181D27] dark:text-white">
                                        {data.data.to_amount}
                                    </p>
                                    <p className="m-0 text-[16px] text-[#414651] dark:text-white">
                                        {data.data.from_amount}
                                    </p>
                                </div>
                            </div>
                        </div>
                    )}

                    {isFetching || data === undefined ? (
                        <Skeleton className="h-[150px] w-full" />
                    ) : (
                        <InfoSummaryCard heading="Transaction Information">
                            <InfoSummary
                                heading="Reference"
                                value={data.data.reference}
                                isCopy
                            />
                            <InfoSummary
                                heading="Created at"
                                value={`${data.data.created_at.split("*")[0]}, ${data.data.created_at.split("*")[1]}`}
                                isLengthy={false}
                            />
                            <InfoSummary
                                heading="Remarks"
                                value={data.data.narration}
                            />
                        </InfoSummaryCard>
                    )}

                    {isFetching || data === undefined ? (
                        <Skeleton className="h-[150px] w-full" />
                    ) : (
                        <InfoSummaryCard heading="Currency Information">
                            <InfoSummary heading="Fees" value={data.data.fee} />
                            <InfoSummary
                                heading={`Total ${data.data.mode === "credit" ? "Credited" : "Debited"}`}
                                value={data.data.total_debited}
                                textLimit={35}
                                isLengthy={false}
                            />
                            <InfoSummary
                                heading="Currency Pair"
                                value={`${data.data.from_currency} → ${data.data.to_currency}`}
                            />
                        </InfoSummaryCard>
                    )}

                    {isFetching || data === undefined ? (
                        <Skeleton className="h-[100px] w-full" />
                    ) : (
                        <InfoSummaryCard heading="Sender Information">
                            <InfoSummary
                                heading="Account Used"
                                value={data.data.from_currency}
                            />
                            {data.data.fee_currency !== "USDC" &&
                                data.data.fee_currency !== "USDC" && (
                                    <>
                                        <InfoSummary
                                            heading="Sender Name"
                                            value={data.data.from_account_name}
                                            isLengthy={false}
                                        />
                                        <InfoSummary
                                            heading="Sender Account"
                                            value={
                                                data.data.from_account_number
                                            }
                                            isLengthy={false}
                                            isCopy
                                        />
                                        <InfoSummary
                                            heading="Sender Bank"
                                            value={data.data.from_bank_name}
                                            isLengthy={false}
                                        />
                                    </>
                                )}
                        </InfoSummaryCard>
                    )}

                    {isFetching || data === undefined ? (
                        <Skeleton className="h-[200px] w-full" />
                    ) : (
                        <>
                            {data.data.fee_currency === "USDC" ||
                            data.data.fee_currency === "USDT" ? (
                                <>
                                    <InfoSummaryCard heading="Beneficiary Information">
                                        <InfoSummary
                                            heading="Asset"
                                            value={data.data.to_currency}
                                        />
                                        <InfoSummary
                                            heading="Network"
                                            value={data.data?.to_network || ""}
                                        />
                                        <InfoSummary
                                            heading="Wallet Address"
                                            value={data.data?.to_address || ""}
                                            isCopy
                                        />
                                    </InfoSummaryCard>
                                </>
                            ) : null}

                            {data.data.fee_currency !== "USDC" &&
                            data.data.fee_currency !== "USDT" ? (
                                <>
                                    <InfoSummaryCard heading="Beneficiary Information">
                                        <InfoSummary
                                            heading="Name"
                                            value={
                                                data.data.to_account_name || ""
                                            }
                                        />
                                        <InfoSummary
                                            heading="Account Name"
                                            value={
                                                data.data?.to_account_name || ""
                                            }
                                            isCopy
                                        />
                                        <InfoSummary
                                            heading="Account Number"
                                            value={
                                                data.data?.to_account_number ||
                                                ""
                                            }
                                            isCopy
                                        />
                                        <InfoSummary
                                            heading="Bank Name"
                                            value={
                                                data.data?.to_bank_name || ""
                                            }
                                        />
                                    </InfoSummaryCard>
                                </>
                            ) : null}
                        </>
                    )}
                </section>
            </SheetContent>
        </Sheet>
    );
};

export default ViewTransactionDetailsModal;
