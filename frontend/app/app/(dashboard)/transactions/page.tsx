import React from "react";
import { ProtectedRoute } from "@/components/protected/ProtectedRoute";
import TransactionsOverview from "@/components/transactions/TransactionsOverview";

const Transactions = () => {
    return (
        <div className="scrollbar-hide no-scrollbar mx-auto mt-[100px] mb-[32px] h-full w-[90%] overflow-auto md:w-[95%] lg:h-[calc(100vh-180px)] lg:w-full xl:mt-[32px]">
            <ProtectedRoute>
                <TransactionsOverview />
            </ProtectedRoute>
        </div>
    );
};

export default Transactions;
