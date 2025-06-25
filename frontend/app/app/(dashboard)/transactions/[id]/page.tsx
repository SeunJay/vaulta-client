import { ProtectedRoute } from "@/components/protected/ProtectedRoute";
import Details from "@/components/transactions/Details";
import React from "react";

const TransactionDetails = () => {
    return (
        <div className="scrollbar-hide no-scrollbar mx-auto mt-[100px] mb-[32px] h-[calc(100vh-250px)] w-[90%] overflow-auto focus:outline-none md:w-[95%] lg:h-[calc(100vh-180px)] lg:w-full xl:mt-[0px]">
            <ProtectedRoute>
                <Details />
            </ProtectedRoute>
        </div>
    );
};

export default TransactionDetails;
