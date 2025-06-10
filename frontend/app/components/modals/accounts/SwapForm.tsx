import React, { useCallback, useState } from "react";
import { motion, useAnimation } from "framer-motion";
import { Button } from "@/components/ui/button";
import FXCurrencyInput from "@/components/form/input/FXCurrencyInput";
import useFetchAllAccounts from "@/hooks/accounts/useFetchAllAccounts";
import { useAppSelector } from "@/redux/hook";
import { getDashboardData } from "@/redux/dashboard/dashboardSlice";
import SwitchVerticalIcon from "@/components/svg_components/SwitchVerticalIcon";
import { currencyNameToSymbol } from "@/constants/currencyMaps";

interface FXAccount {
    id: string;
    currencyCode: string;
    balance: string;
}

interface Props {
    handleModalVisibility: (status: boolean) => void;
    popoverContainer?: React.RefObject<HTMLElement | null>;
}

const SwapForm = ({ handleModalVisibility }: Props) => {
    const controls = useAnimation();

    const { activeAccount } = useAppSelector(getDashboardData);
    const { currencyCode, balance, id } = activeAccount;

    const [senderAmount, setSenderAmount] = useState("0");
    const [receiverAmount, setReceiverAmount] = useState("0");

    const { allAccounts } = useFetchAllAccounts();

    const [senderAccount, setSenderAccount] = useState<FXAccount>({
        id,
        currencyCode,
        balance,
    });

    const [receiverAccount, setReceiverAccount] = useState<FXAccount>({
        id,
        currencyCode,
        balance,
    });

    const handleSenderAmountChange = (amount: string) =>
        setSenderAmount(amount);

    const handleReceiverAmountChange = (amount: string) =>
        setReceiverAmount(amount);

    const handleSwap = useCallback(() => {
        setSenderAccount(prev => ({ ...receiverAccount }));
        setReceiverAccount(prev => ({ ...senderAccount }));

        controls
            .start({
                rotate: 360,
                transition: { duration: 0.5, ease: "linear" },
            })
            .then(() => {
                controls.set({ rotate: 0 });
            });
    }, [controls, senderAccount, receiverAccount]);

    const handleSenderAccountChange = (id: string) => {
        const updatedAccount = allAccounts.find(account => account.id === id);
        if (!updatedAccount) return;
        const senderAcct = {
            id: updatedAccount.id,
            currencyCode: updatedAccount.currency,
            balance: updatedAccount.balance,
        };
        setSenderAccount(senderAcct);
    };

    const handleReceiverAccountChange = (id: string) => {
        const updatedAccount = allAccounts.find(account => account.id === id);
        if (!updatedAccount) return;
        const senderAcct = {
            id: updatedAccount.id,
            currencyCode: updatedAccount.currency,
            balance: updatedAccount.balance,
        };
        setReceiverAccount(senderAcct);
    };

    return (
        <section className="mt-[20px] flex w-full flex-col gap-[20px]">
            <div className="relative flex flex-col gap-[12px]">
                <FXCurrencyInput
                    labelText="Send from"
                    account={senderAccount}
                    accounts={allAccounts}
                    onChange={handleSenderAccountChange}
                    amount={senderAmount}
                    onAmountChange={handleSenderAmountChange}
                />

                <FXCurrencyInput
                    labelText="Send to"
                    account={receiverAccount}
                    accounts={allAccounts}
                    onChange={handleReceiverAccountChange}
                    amount={receiverAmount}
                    onAmountChange={handleReceiverAmountChange}
                />

                <motion.span
                    className="absolute top-[37%] left-[45%] z-10 flex h-[50px] w-[50px] cursor-pointer items-center justify-center rounded-full border-3 border-[#E9EAEB] bg-[#F5F5F5] dark:border-[#373A41] dark:bg-[#0C0E12]"
                    animate={controls}
                    onClick={handleSwap}
                >
                    <SwitchVerticalIcon />
                </motion.span>
            </div>

            <div className="flex h-[42px] w-full items-center justify-between rounded-[8px] border border-[#E9EAEB] p-[12px] dark:border-[#373A41]">
                <p className="text-[12px] leading-[18px] text-[#535862]">
                    Exchange rate (refreshed every 30 secs)
                </p>

                <p className="text-[12px] leading-[18px] font-medium text-[#181D27]">
                    1 {senderAccount.currencyCode} = 1.35
                    {receiverAccount.currencyCode}
                </p>
            </div>

            <div className="flex w-full flex-col gap-[8px]">
                <div className="flex items-center justify-between">
                    <h2 className="m-0 text-[12px] font-normal text-[#535862] dark:text-white">
                        Fee
                    </h2>
                    <h2 className="m-0 text-[12px] font-medium text-[#181D27] dark:text-white">
                        {currencyNameToSymbol[receiverAccount.currencyCode]}10
                    </h2>
                </div>
                <div className="flex items-center justify-between">
                    <h2 className="m-0 text-[12px] font-normal text-[#535862] dark:text-white">
                        Total Amount Receivable
                    </h2>
                    <h2 className="m-0 text-[12px] font-medium text-[#181D27] dark:text-white">
                        10 {receiverAccount.currencyCode}
                    </h2>
                </div>
            </div>

            <div className="mx-auto mt-[12px] flex h-auto w-full flex-col-reverse items-center justify-between gap-4 md:flex-row md:gap-5">
                <Button
                    variant="ghost"
                    className="flex h-[50px] w-full flex-1 cursor-pointer items-center gap-2 rounded-[7px] border border-[#D5D7DA] p-0 px-[10px] py-[5px] text-right font-medium text-[#414651] md:h-[42px] dark:text-[#fff]"
                    type="button"
                    onClick={() => handleModalVisibility(false)}
                >
                    Cancel
                </Button>
                <Button
                    type="button"
                    variant={"primary"}
                    className="flex h-[50px] w-full flex-1 cursor-pointer items-center gap-2 rounded-[7px] bg-[#EAAA08] p-0 px-[10px] py-[5px] text-right font-medium text-[#fff] md:h-[42px]"
                    onClick={() => handleModalVisibility(false)}
                >
                    Swap
                </Button>
            </div>
        </section>
    );
};

export default SwapForm;
