import React from "react";
import Dashboard from "@/components/dashboard/Dashboard";
import { ProtectedRoute } from "@/components/protected/ProtectedRoute";

const DashboardPage = () => {
    return (
        <div className="no-scrollbar mx-auto mt-[100px] mb-[32px] h-[calc(100vh-250px)] w-[90%] overflow-auto focus:outline-none md:w-[95%] lg:h-[calc(100vh-180px)] lg:w-full xl:mt-[0px]">
            <ProtectedRoute>
                <Dashboard />
            </ProtectedRoute>
        </div>
    );
};

export default DashboardPage;
