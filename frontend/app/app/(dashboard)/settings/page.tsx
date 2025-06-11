import React from "react";
import { ProtectedRoute } from "@/components/protected/ProtectedRoute";
import Settings from "@/components/settings/Settings";

const SettingsPage = () => {
    return (
        <div className="scrollbar-hide mx-auto mt-[100px] mb-[32px] h-full w-[90%] overflow-auto md:w-[95%] lg:w-full xl:mt-[32px]">
            <ProtectedRoute>
                <Settings />
            </ProtectedRoute>
        </div>
    );
};

export default SettingsPage;
