"use client";
import React from "react";
import InfoSummaryCard from "../ui/info-summary/InfoSummaryCard";
import InfoSummary from "../ui/info-summary/InfoSummary";

const TransferReview = () => {
    return (
        <main className="mx-auto flex max-w-[640px] flex-col gap-[16px] px-0 md:px-[24px]">
            <div className="flex h-auto w-full flex-col items-center gap-[16px] rounded-[8px] border px-[10px] py-[16px]">
                <h2 className="m-0 text-[16px] font-medium text-[#181D27] dark:text-white">
                    FX Transfer Confirmation
                </h2>

                <div className="flex flex-col items-center gap-0.5 text-[#181D27] dark:text-white">
                    <p className="m-0 text-[14px]">
                        You are about to make a transfer of
                    </p>
                    <h2 className="m-0 text-[24px] font-bold">£3,500.00</h2>
                </div>
            </div>

            <div className="flex h-auto w-full flex-col items-center gap-[16px] rounded-[8px] border p-[12px]">
                <InfoSummaryCard heading="Transaction Information">
                    <InfoSummary
                        heading="Exchange Rate (guaranteed for 12 hrs)"
                        value="1 GBP = 1.35 USD"
                    />
                    <InfoSummary
                        heading="Total Amount Payable"
                        value="£3,510"
                    />
                    <InfoSummary heading="Recipient gets" value="$4740.40" />
                    <InfoSummary heading="5% Fee" value="£10" />
                    <InfoSummary
                        heading="Estimated Arrival time"
                        value="24hrs"
                    />
                </InfoSummaryCard>

                <InfoSummaryCard heading="Beneficiary Information">
                    <InfoSummary heading="Account Name" value="Tunde Dada" />
                    <InfoSummary heading="Bank Name" value="Bank of Columbia" />
                    <InfoSummary heading="Account Number" value="1234567899" />
                    <InfoSummary heading="Routing Number" value="1234567899" />
                    <InfoSummary heading="Account Type" value="Savings" />
                    <InfoSummary
                        heading="Bank Address"
                        value="5a Columbia Street, 5th FLoor, US"
                    />
                </InfoSummaryCard>
            </div>
        </main>
    );
};

export default TransferReview;
