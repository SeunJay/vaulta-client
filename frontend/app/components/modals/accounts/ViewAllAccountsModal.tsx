import React from "react";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import { FormattedAccount } from "@/apiSlices/accounts/accountsAPI.types";
import AccountBalanceCard from "@/components/dashboard/_partial/AccountBalanceCard";
import { currencyNameToSymbol } from "@/constants/currencyMaps";

interface Props {
    isOpen: boolean;
    allAccounts: FormattedAccount[];
    handleModalVisibility: (status: boolean) => void;
}

const ViewAllAccountsModal = ({
    isOpen,
    allAccounts,
    handleModalVisibility,
}: Props) => {
    return (
        <Dialog open={isOpen} onOpenChange={() => handleModalVisibility(false)}>
            <DialogContent className="!max-w-[500px] gap-[20px] overflow-hidden pb-[25px] dark:border dark:border-[#373A41]">
                <DialogHeader className="flex flex-col gap-[16px]">
                    <div className="flex flex-col gap-[4px]">
                        <DialogTitle className="m-0 text-[16px] leading-[24px] font-semibold text-[#181D27] dark:text-[#fff]">
                            Accounts
                        </DialogTitle>

                        <DialogDescription className="m-0 text-[14px] leading-[20px] font-normal text-[#535862] dark:text-[#76797f]">
                            View all your accounts here.
                        </DialogDescription>
                    </div>
                </DialogHeader>

                <div className="grid h-auto w-full grid-cols-2 gap-[16px]">
                    {allAccounts.length > 0 &&
                        allAccounts.map((acct, i) => (
                            <AccountBalanceCard
                                key={i}
                                id={acct.id}
                                currencyCode={acct.currency}
                                network={acct.network || ""}
                                symbol={currencyNameToSymbol[acct.currency]}
                                balance={acct.balance}
                                onClick={() => {}}
                            />
                        ))}
                </div>
            </DialogContent>
        </Dialog>
    );
};

export default ViewAllAccountsModal;
