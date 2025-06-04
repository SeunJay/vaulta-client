import React from "react";
import {
    Sheet,
    SheetClose,
    SheetContent,
    SheetDescription,
    SheetHeader,
    SheetTitle,
} from "@/components/ui/sheet";
import { PDFDownloadLink, PDFViewer } from "@react-pdf/renderer";
import { Button } from "@/components/ui/button";
import InfoSummaryCard from "@/components/ui/info-summary/InfoSummaryCard";
import { X } from "lucide-react";
import TransactionReceiptPDF from "@/components/receipt/TransactionReceiptPDF";

export interface Props {
    isOpen: boolean;
    handleModalVisibility: (status: boolean) => void;
}

interface InfoSummaryProps {
    heading: string;
    value: string;
}

const InfoSummary = ({ heading, value }: InfoSummaryProps) => {
    return (
        <div className="flex w-full items-center justify-between">
            <h2 className="m-0 text-[14px] font-normal text-[#535862]">
                {heading}
            </h2>
            <h2 className="m-0 text-[14px] font-medium text-[#181D27] dark:text-[#fff]">
                {value}
            </h2>
        </div>
    );
};

const ViewTransactionDetailsModal = ({
    isOpen,
    handleModalVisibility,
}: Props) => {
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

                <section className="no-scrollbar mt-[20px] flex flex-col gap-[20px] overflow-y-auto px-[15px] pb-[20px] md:mt-[50px] md:px-[24px]">
                    <div className="h-[114px] rounded-[8px] border border-[#E9EAEB] px-[16px] py-[10px]">
                        <div className="flex h-full flex-col gap-[4px]">
                            <div className="flex items-center justify-between">
                                <h2 className="m-0 text-[14px] font-normal text-[#181D27]">
                                    FX Transfer to Tunde Dada
                                </h2>
                            </div>

                            <div className="flex flex-col gap-[4px]">
                                <p className="m-0 text-[24px] font-bold text-[#181D27]">
                                    $3,500.00
                                </p>
                                <p className="m-0 text-[16px] text-[#414651]">
                                    ₦2,712,000
                                </p>
                            </div>
                        </div>
                    </div>

                    <InfoSummaryCard heading="Transaction Information">
                        <InfoSummary
                            heading="Transaction ID"
                            value="TXN123456789"
                        />
                        <InfoSummary
                            heading="Created at"
                            value="10 May 2025, 14:22"
                        />
                        <InfoSummary heading="Remarks" value="May Salary" />
                    </InfoSummaryCard>

                    <InfoSummaryCard heading="Currency Information">
                        <InfoSummary heading="Fees" value="$15" />
                        <InfoSummary heading="Total Debited" value="$2,015" />
                        <InfoSummary
                            heading="Currency Pair"
                            value="USD → NGN"
                        />
                        <InfoSummary
                            heading="Exchange Rate"
                            value="1 USD = ₦1,356"
                        />
                    </InfoSummaryCard>

                    <InfoSummaryCard heading="Sender Information">
                        <InfoSummary heading="Account Used" value="USD" />
                        <InfoSummary
                            heading="Initiated by"
                            value="Oluwaseun Jayeoba"
                        />
                    </InfoSummaryCard>

                    <InfoSummaryCard heading="Beneficiary Information">
                        <InfoSummary heading="Name" value="Tunde Dada" />
                        <InfoSummary
                            heading="Bank Name"
                            value="GTBank Nigeria"
                        />
                        <InfoSummary
                            heading="Account Number"
                            value="******423"
                        />
                        <InfoSummary heading="Account Type" value="Savings" />
                        <InfoSummary heading="Country" value="Nigeria" />
                    </InfoSummaryCard>
                </section>

                <div className="mx-auto mt-10 h-auto w-[90%]">
                    <Button
                        type="button"
                        variant={"primary"}
                        className="flex h-[60px] w-full flex-1 cursor-pointer items-center gap-2 rounded-[7px] bg-[#EAAA08] p-0 px-[10px] py-[5px] text-right font-medium text-[#fff] outline-none md:h-[42px]"
                    >
                        <PDFDownloadLink
                            className="text-white"
                            document={<TransactionReceiptPDF />}
                            fileName="receipt.pdf"
                        >
                            Download Receipt
                        </PDFDownloadLink>
                    </Button>
                </div>
            </SheetContent>
        </Sheet>
    );
};

export default ViewTransactionDetailsModal;
