import React from "react";
import Dashboard from "@/components/dashboard/Dashboard";
import { ProtectedRoute } from "@/components/protected/ProtectedRoute";

const DashboardPage = () => {
    return (
        <div className="scrollbar-hide no-scrollbar mx-auto mt-[120px] mb-[0px] h-full w-[90%] overflow-auto focus:outline-none md:w-[95%] lg:h-[calc(100vh-150px)] lg:w-full xl:mt-[0px]">
            <ProtectedRoute>
                <Dashboard />
            </ProtectedRoute>
        </div>
    );
};

export default DashboardPage;
