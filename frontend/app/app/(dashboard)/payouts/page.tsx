import PayoutsOverview from "@/components/payouts/PayoutsOverview";
import React from "react";

const Payouts = () => {
    return (
        <div className="scrollbar-hide mx-auto mt-[100px] mb-[32px] h-full w-[90%] overflow-auto md:w-[95%] lg:w-full xl:mt-[32px]">
            <PayoutsOverview />
        </div>
    );
};

export default Payouts;
