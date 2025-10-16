import React from "react";
import Details from "@/components/accounts/Details";
import { ProtectedRoute } from "@/components/protected/ProtectedRoute";

const AccountDetails = () => {
    return (
        <div className="no-scrollbar mx-auto mt-[100px] mb-[32px] h-[calc(100vh-250px)] w-[90%] overflow-auto focus:outline-none md:w-[95%] lg:h-[calc(100vh-180px)] lg:w-full xl:mt-[0px]">
            <ProtectedRoute>
                <Details />
            </ProtectedRoute>
        </div>
    );
};

export default AccountDetails;
