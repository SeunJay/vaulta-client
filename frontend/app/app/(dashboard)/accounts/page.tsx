import React from "react";
import { ProtectedRoute } from "@/components/protected/ProtectedRoute";
import AccountsContainer from "@/components/accounts/AccountsContainer";
import AccountsMainControls from "@/components/accounts/AccountsMainControls";

const Accounts = () => {
    return (
        <div className="no-scrollbar mx-auto mt-[100px] mb-[32px] h-[calc(100vh-250px)] w-[90%] overflow-auto focus:outline-none md:w-[95%] lg:h-[calc(100vh-180px)] lg:w-full xl:mt-[0px]">
            <ProtectedRoute>
                <div className="flex h-auto w-full flex-col gap-[26px]">
                    <AccountsMainControls />
                    <AccountsContainer />
                </div>
            </ProtectedRoute>
            {/* <TransactionHistory /> */}
        </div>
    );
};

export default Accounts;
