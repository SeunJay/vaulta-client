import PayoutsOverview from "@/components/payouts/PayoutsOverview";
import { ProtectedRoute } from "@/components/protected/ProtectedRoute";
import React from "react";

const Payouts = () => {
    return (
        <div className="no-scrollbar mx-auto mt-[75px] mb-[32px] h-[calc(100vh-150px)] w-[90%] overflow-auto md:w-[95%] lg:h-[calc(100vh-150px)] lg:w-full xl:mt-[0px]">
            <ProtectedRoute>
                <PayoutsOverview />
            </ProtectedRoute>
        </div>
    );
};

export default Payouts;
