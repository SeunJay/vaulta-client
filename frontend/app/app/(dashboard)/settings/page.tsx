import React from "react";
import { ProtectedRoute } from "@/components/protected/ProtectedRoute";
import Settings from "@/components/settings/Settings";

const SettingsPage = () => {
    return (
        <div className="scrollbar-hide no-scrollbar mx-auto mt-[100px] mb-[32px] h-full w-[90%] overflow-auto focus:outline-none md:w-[95%] lg:h-[calc(100vh-135px)] lg:w-full xl:mt-[-15px]">
            <ProtectedRoute>
                <Settings />
            </ProtectedRoute>
        </div>
    );
};

export default SettingsPage;
