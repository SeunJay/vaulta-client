import React from "react";
import Dashboard from "@/components/dashboard/Dashboard";
import { ProtectedRoute } from "@/components/protected/ProtectedRoute";

const DashboardPage = () => {
    return (
        <div className="scrollbar-hide mx-auto mt-[120px] mb-[0px] h-full w-[90%] overflow-auto md:w-[95%] lg:w-full xl:mt-[32px]">
            <ProtectedRoute>
                <Dashboard />
            </ProtectedRoute>
        </div>
    );
};

export default DashboardPage;
