import React, { useState } from "react";
import HistoryItem from "./_partial/HistoryItem";
import { FormattedTransactionResponse } from "@/apiSlices/transactions/transactionsAPI.types";

interface Props {
    isFetching: boolean;
    transaction: FormattedTransactionResponse | undefined;
}

const TransactionHistory = ({ isFetching, transaction }: Props) => {
    const [activeStep, setActiveStep] = useState("transfer-initiated");

    const updateActiveStep = (step: string) => setActiveStep(step);

    return (
        <section className="w-full dark:bg-[#0C0E12]">
            <div className="flex w-full flex-col gap-0.5">
                <HistoryItem
                    label="Transfer Initiated"
                    value={`${transaction?.data.created_at.split("*")[0]}, ${transaction?.data.created_at.split("*")[1]}`}
                    step="transfer-initiated"
                    isChecked
                    activeStep={activeStep}
                    updateActiveStep={updateActiveStep}
                    isFetching={isFetching}
                />
                <HistoryItem
                    label="Awaiting Funding"
                    value="We are yet to receive the funds from your bank"
                    step="awaiting-funds"
                    activeStep={activeStep}
                    updateActiveStep={updateActiveStep}
                    isFetching={isFetching}
                />
                <HistoryItem
                    label="Funding Received"
                    value="Thursday, 30 May 2:22pm"
                    step="received-funds"
                    activeStep={activeStep}
                    updateActiveStep={updateActiveStep}
                    isFetching={isFetching}
                />
                <HistoryItem
                    label="Transfer in progress"
                    value="Thursday, 30 May 2:45pm"
                    step="transfer-progress"
                    activeStep={activeStep}
                    updateActiveStep={updateActiveStep}
                    isFetching={isFetching}
                />
                <HistoryItem
                    label="Money received by beneficiary"
                    value="Friday, 31 May 1:15am"
                    isLastItem
                    step="transfer-done"
                    activeStep={activeStep}
                    updateActiveStep={updateActiveStep}
                    isFetching={isFetching}
                />
            </div>
        </section>
    );
};

export default TransactionHistory;
