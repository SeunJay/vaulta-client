import React from "react";
import { ProtectedRoute } from "@/components/protected/ProtectedRoute";
import AccountsContainer from "@/components/accounts/AccountsContainer";
import AccountsMainControls from "@/components/accounts/AccountsMainControls";
import TransactionHistory from "@/components/accounts/TransactionHistory";

const Accounts = () => {
    return (
        <div className="scrollbar-hide mx-auto mt-[100px] mb-[32px] h-full w-[90%] overflow-auto md:w-[95%] lg:w-full xl:mt-[32px]">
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
