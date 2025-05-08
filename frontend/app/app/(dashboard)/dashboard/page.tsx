import React from "react";
import Dashboard from "@/components/dashboard/Dashboard";

const DashboardPage = () => {
    return (
        <div className="scrollbar-hide mx-auto mt-[120px] mb-[32px] h-full w-[90%] overflow-auto md:w-[95%] lg:w-full xl:mt-[32px]">
            <Dashboard />
        </div>
    );
};

export default DashboardPage;
