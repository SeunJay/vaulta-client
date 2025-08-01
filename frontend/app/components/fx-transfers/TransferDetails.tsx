"use client";
import React, { useCallback, useState } from "react";
import useFetchAllAccounts from "@/hooks/accounts/useFetchAllAccounts";
import { useAppDispatch, useAppSelector } from "@/redux/hook";
import { motion, useAnimation } from "framer-motion";
import { Button } from "@/components/ui/button";
import FXCurrencyInput from "../form/input/FXCurrencyInput";
import SwitchVerticalIcon from "../svg_components/SwitchVerticalIcon";
import { useRouter } from "next/navigation";
import { updateDestinationAcct, updateSourceAcct } from "@/redux/fx/fxSlice";
import { getDashboardData } from "@/redux/dashboard/dashboardSlice";
import useExchangeRates from "@/hooks/dashboard/useExchangeRates";
import formatCash from "@/lib/formatCash";

interface FXAccount {
    id: string;
    currencyCode: string;
    balance: string;
    network: string;
}

const TransferDetails = () => {
    const controls = useAnimation();
    const dispatch = useAppDispatch();

    const { activeAccount } = useAppSelector(getDashboardData);

    const { allAccounts, defaultSourceAcct, defaultDestinationAcct } =
        useFetchAllAccounts();
    const router = useRouter();

    const [senderAmount, setSenderAmount] = useState("0");
    const [receiverAmount, setReceiverAmount] = useState("0");

    const [senderAccount, setSenderAccount] = useState<FXAccount>({
        id: defaultSourceAcct ? defaultSourceAcct.id : "",
        currencyCode: defaultSourceAcct ? defaultSourceAcct.currency : "",
        balance: defaultSourceAcct ? defaultSourceAcct.balance : "",
        network: defaultSourceAcct ? defaultSourceAcct.network : "",
    });

    const [receiverAccount, setReceiverAccount] = useState<FXAccount>({
        id: defaultDestinationAcct ? defaultDestinationAcct.id : "",
        currencyCode: defaultDestinationAcct
            ? defaultDestinationAcct.currency
            : "",
        balance: defaultDestinationAcct ? defaultDestinationAcct.balance : "",
        network: defaultDestinationAcct ? defaultDestinationAcct.network : "",
    });

    const { latestRate } = useExchangeRates({
        from_currency: senderAccount.currencyCode,
        to_currency: receiverAccount.currencyCode,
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
            network: updatedAccount.network || "",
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
            network: updatedAccount.network || "",
        };
        setReceiverAccount(senderAcct);
    };

    const goToNextPage = () => {
        dispatch(
            updateSourceAcct({
                currencyCode: senderAccount.currencyCode,
                amount: senderAmount,
                balance: senderAccount.balance,
                // network: senderAccount.network || "",
            }),
        );

        dispatch(
            updateDestinationAcct({
                currencyCode: receiverAccount.currencyCode,
                amount: receiverAmount,
                // network: updatedAccount.network || "",
            }),
        );
        router.push("fx-transfers/beneficiary-details");
    };

    return (
        <main className="mx-auto flex max-w-[600px] flex-col gap-[24px] px-[24px]">
            <h2 className="m-0 text-[16px] leading-[24px] font-medium text-[#181D27] dark:text-white">
                Transfer Details
            </h2>

            <div className="relative flex flex-col gap-[12px]">
                <FXCurrencyInput
                    labelText="You send"
                    account={senderAccount}
                    accounts={allAccounts}
                    amount={senderAmount}
                    onAmountChange={handleSenderAmountChange}
                    onChange={handleSenderAccountChange}
                    otherSelectedCurrency={receiverAccount.currencyCode}
                />

                <FXCurrencyInput
                    labelText="Recipient gets"
                    account={receiverAccount}
                    accounts={allAccounts}
                    amount={receiverAmount}
                    onAmountChange={handleReceiverAmountChange}
                    onChange={handleReceiverAccountChange}
                    otherSelectedCurrency={senderAccount.currencyCode}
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
                    1 {senderAccount.currencyCode} ={formatCash("", latestRate)}
                    {receiverAccount.currencyCode}
                </p>
            </div>

            <div className="flex w-full flex-col gap-[8px]">
                <div className="flex items-center justify-between">
                    <h2 className="m-0 text-[12px] font-normal text-[#535862] dark:text-white">
                        Total Fee
                    </h2>
                    {/* <h2 className="m-0 text-[12px] font-medium text-[#181D27] dark:text-white">
                        {currencyNameToSymbol[receiverAccount.currencyCode]}10
                    </h2> */}
                </div>
                <div className="flex items-center justify-between">
                    <h2 className="m-0 text-[12px] font-normal text-[#535862] dark:text-white">
                        Total Amount Payable
                    </h2>
                    <h2 className="m-0 text-[12px] font-medium text-[#181D27] dark:text-white">
                        {(Number(senderAmount) * Number(latestRate)).toFixed(2)}
                        {receiverAccount.currencyCode}
                    </h2>
                </div>
                <div className="flex items-center justify-between">
                    <h2 className="m-0 text-[12px] font-normal text-[#535862] dark:text-white">
                        Estimated Arrival time
                    </h2>
                    <h2 className="m-0 text-[12px] font-medium text-[#181D27] dark:text-white">
                        24hrs
                    </h2>
                </div>
            </div>

            <div className="mx-auto mt-[32px] flex h-auto w-full flex-col-reverse items-center justify-between gap-4 md:flex-row md:gap-5">
                <Button
                    variant="ghost"
                    className="flex h-[50px] w-full flex-1 cursor-pointer items-center gap-2 rounded-[7px] border border-[#D5D7DA] p-0 px-[10px] py-[5px] text-right font-medium text-[#414651] md:h-[42px] dark:text-[#fff]"
                    type="button"
                >
                    Back
                </Button>
                <Button
                    type="button"
                    variant={"primary"}
                    className="flex h-[50px] w-full flex-1 cursor-pointer items-center gap-2 rounded-[7px] bg-[#EAAA08] p-0 px-[10px] py-[5px] text-right font-medium text-[#fff] md:h-[42px]"
                    onClick={goToNextPage}
                >
                    Next
                </Button>
            </div>
        </main>
    );
};

export default TransferDetails;
