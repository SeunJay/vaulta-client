import AccountsMainControls from "@/components/accounts/AccountsMainControls";
import TransactionHistory from "@/components/accounts/TransactionHistory";
import React from "react";

const Accounts = () => {
    return (
        <div className="scrollbar-hide mx-auto mt-[100px] mb-[32px] h-full w-[90%] overflow-auto md:w-[95%] lg:w-full xl:mt-[32px]">
            <AccountsMainControls />
            <TransactionHistory />
        </div>
    );
};

export default Accounts;
