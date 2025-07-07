import React from "react";
import Details from "@/components/accounts/Details";
import { ProtectedRoute } from "@/components/protected/ProtectedRoute";

const AccountDetails = () => {
    return (
        <div className="scrollbar-hide no-scrollbar mx-auto mt-[100px] mb-[32px] h-full w-[90%] overflow-auto md:w-[95%] lg:h-[calc(100vh-150px)] lg:w-full xl:mt-[0px]">
            <ProtectedRoute>
                <Details />
            </ProtectedRoute>
        </div>
    );
};

export default AccountDetails;
