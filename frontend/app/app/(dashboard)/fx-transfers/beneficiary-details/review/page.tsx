import React from "react";
import { ProtectedRoute } from "@/components/protected/ProtectedRoute";
import TransferReview from "@/components/fx-transfers/TransferReview";

const ReviewPage = () => {
    return (
        <div className="scrollbar-hide mx-auto mt-[100px] mb-[32px] h-full w-[90%] overflow-auto md:w-[95%] lg:w-full xl:mt-[32px]">
            <ProtectedRoute>
                <TransferReview />
            </ProtectedRoute>
        </div>
    );
};

export default ReviewPage;
