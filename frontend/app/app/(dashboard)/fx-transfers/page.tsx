import React from "react";
import { ProtectedRoute } from "@/components/protected/ProtectedRoute";
import TransferDetails from "@/components/fx-transfers/TransferDetails";

const FXTransfers = () => {
    return (
        <div className="scrollbar-hide mx-auto mt-[100px] mb-[32px] h-full w-[90%] overflow-auto md:w-[95%] lg:h-[calc(100vh-150px)] lg:w-full xl:mt-[0px]">
            <ProtectedRoute>
                <TransferDetails />
            </ProtectedRoute>
        </div>
    );
};

export default FXTransfers;
