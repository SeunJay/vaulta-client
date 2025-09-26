"use client";
import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
    Tooltip,
    TooltipContent,
    TooltipProvider,
    TooltipTrigger,
} from "@/components/ui/tooltip";
import useFetchAllAccounts from "@/hooks/accounts/useFetchAllAccounts";
import { useAppDispatch } from "@/redux/hook";
import { motion, useAnimation } from "framer-motion";
import { Button } from "@/components/ui/button";
import FXCurrencyInput from "../form/input/FXCurrencyInput";
import SwitchVerticalIcon from "../svg_components/SwitchVerticalIcon";
import { useRouter } from "next/navigation";
import {
    updateDestinationAcct,
    updateExchangeRateText,
    updateFXFees,
    updateSourceAcct,
    updateTotalPayableAmount,
} from "@/redux/fx/fxSlice";
import useExchangeRates from "@/hooks/dashboard/useExchangeRates";
import formatCash from "@/lib/formatCash";
import {
    useCalculateInstantFXFeesMutation,
    useFetchInstantFXFeesQuery,
} from "@/apiSlices/fees/feesAPISlice";
import { toast } from "react-toastify";
import { currencyNameToSymbol } from "@/constants/currencyMaps";
import { parseCurrencyString } from "@/lib/utils";
import OrangeIcon from "../svg_components/OrangeIcon";
import InfoIcon from "../svg_components/InfoIcon";

interface FXAccount {
    id: string;
    currencyCode: string;
    balance: string;
    network: string;
}

const TransferDetails = () => {
    const controls = useAnimation();
    const dispatch = useAppDispatch();

    const { allAccounts, defaultSourceAcct, defaultDestinationAcct } =
        useFetchAllAccounts();
    const router = useRouter();

    const [disable, setDisable] = useState(true);
    const [senderAmount, setSenderAmount] = useState("0");
    const [receiverAmount, setReceiverAmount] = useState("0");
    const [lastEdited, setLastEdited] = useState<"sender" | "receiver">(
        "sender",
    );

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

    const { data: instantFXResponse } = useFetchInstantFXFeesQuery(
        {
            amount:
                senderAccount.currencyCode === "NGN"
                    ? parseFloat(senderAmount) * 100
                    : parseFloat(senderAmount),
            from_currency: senderAccount.currencyCode,
            to_currency: receiverAccount.currencyCode,
            from_network: senderAccount.network,
            to_network: receiverAccount.network,
            source_type: "balance",
        },
        {
            skip:
                !senderAccount.currencyCode ||
                !receiverAccount.currencyCode ||
                parseFloat(senderAmount) === 0,
        },
    );

    const instantFXFees = useMemo(() => {
        if (!instantFXResponse) return 0;

        return instantFXResponse.data?.fee_currency === "NGN"
            ? instantFXResponse.data?.fee_amount / 100
            : instantFXResponse.data?.fee_amount;
    }, [instantFXResponse]);

    const instantFXFeeCurrency = useMemo(() => {
        if (!instantFXResponse) return "";

        return instantFXResponse.data?.fee_currency;
    }, [instantFXResponse]);

    useEffect(() => {
        const receiverAmount = (
            Number(senderAmount) * Number(latestRate)
        ).toFixed(2);
        setReceiverAmount(receiverAmount);
    }, [senderAmount]);

    useEffect(() => {
        const isSenderAmountPositive = Number(senderAmount) > 0;
        const isBalanceSufficient =
            parseCurrencyString(senderAccount.balance) > Number(senderAmount);
        const isDifferentCurrency =
            senderAccount.currencyCode !== receiverAccount.currencyCode;

        if (
            isSenderAmountPositive &&
            isBalanceSufficient &&
            isDifferentCurrency
        ) {
            setDisable(false);
        } else {
            setDisable(true);
        }
    }, [senderAmount, senderAccount.balance]);

    const { latestRate, rate_currency } = useExchangeRates({
        from_currency: senderAccount.currencyCode,
        to_currency: receiverAccount.currencyCode,
    });

    const formattedRateText = useMemo(() => {
        if (!latestRate || latestRate === 0) return "";

        const exchangeRateText =
            receiverAccount.currencyCode === rate_currency
                ? `1 ${senderAccount.currencyCode} = ${formatCash("", latestRate)} ${receiverAccount.currencyCode}`
                : `${formatCash("", latestRate)} ${senderAccount.currencyCode} = 1 ${receiverAccount.currencyCode}`;

        return exchangeRateText;
    }, [latestRate, senderAccount.currencyCode, receiverAccount.currencyCode]);

    // Sync opposite amount when rate or edited amount changes
    useEffect(() => {
        if (!latestRate || latestRate <= 0) return;

        if (lastEdited === "sender") {
            const receiverAmount =
                receiverAccount.currencyCode !== rate_currency
                    ? (Number(senderAmount) * (1 / latestRate)).toFixed(2)
                    : (Number(senderAmount) * latestRate).toFixed(2);
            setReceiverAmount(receiverAmount);
        } else {
            setSenderAmount((Number(receiverAmount) / latestRate).toFixed(2));
        }
    }, [latestRate, senderAmount, receiverAmount, lastEdited]);

    const [calculateInstantFXFees, { isLoading }] =
        useCalculateInstantFXFeesMutation();

    const handleSenderAmountChange = (amount: string) => {
        if (amount === senderAmount) return;
        setSenderAmount(amount);
        setLastEdited("sender");
    };

    const handleReceiverAmountChange = (amount: string) => {
        if (amount === receiverAmount) return;
        setReceiverAmount(amount);
        setLastEdited("receiver");
    };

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

    const goToNextPage = async () => {
        dispatch(updateExchangeRateText(formattedRateText));
        dispatch(
            updateSourceAcct({
                id: senderAccount.id,
                currencyCode: senderAccount.currencyCode,
                amount: senderAmount,
                balance: senderAccount.balance,
                network: senderAccount.network || "",
            }),
        );

        dispatch(
            updateDestinationAcct({
                id: "",
                currencyCode: receiverAccount.currencyCode,
                amount: receiverAmount,
                network: receiverAccount.network || "",
            }),
        );

        try {
            const totalPayableAmount = parseFloat(senderAmount) + instantFXFees;

            const formattedFees = formatCash(
                currencyNameToSymbol[instantFXFeeCurrency],
                instantFXFees,
            ) as string;

            dispatch(updateTotalPayableAmount(totalPayableAmount.toString()));
            dispatch(updateFXFees(formattedFees));
            router.push("fx-transfers/beneficiary-details");
        } catch (error: any) {
            toast.error(error.data.message || "An unexpected error occurred");
        }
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
                    isHideBalance={false}
                />

                <motion.span
                    className="absolute top-[37%] left-[45%] z-10 flex h-[50px] w-[50px] cursor-pointer items-center justify-center rounded-full border-3 border-[#E9EAEB] bg-[#F5F5F5] dark:border-[#373A41] dark:bg-[#0C0E12]"
                    animate={controls}
                    onClick={handleSwap}
                >
                    <SwitchVerticalIcon />
                </motion.span>
            </div>

            {formattedRateText !== "" && (
                <div className="flex h-[42px] w-full items-center justify-between rounded-[8px] border border-[#E9EAEB] p-[12px] dark:border-[#373A41]">
                    <div className="flex items-center gap-[6px]">
                        <div className="flex h-[22.8px] w-[22.8px] items-center justify-center rounded-[24px] border border-[#e9ca90]">
                            <div className="flex h-[16.8px] w-[16.8px] items-center justify-center rounded-full border-[1.2px] border-[#e4ad45]">
                                <OrangeIcon />
                            </div>
                        </div>

                        <p className="text-[12px] leading-[18px] text-[#535862]">
                            Exchange rate
                        </p>
                    </div>

                    <p className="text-[12px] leading-[18px] font-medium text-[#181D27] dark:text-white">
                        {formattedRateText}
                    </p>
                </div>
            )}
            {instantFXFees > 0 && (
                <div className="flex w-full flex-col gap-[8px]">
                    <TooltipProvider>
                        <Tooltip>
                            <div className="flex items-center justify-between">
                                <TooltipTrigger asChild>
                                    <div className="m-0 flex cursor-pointer items-center gap-[4px] text-[12px] font-normal text-[#535862] dark:text-white">
                                        <InfoIcon
                                            strokeColor="#D5D7DA"
                                            width="14"
                                            height="14"
                                        />
                                        Total Fee
                                    </div>
                                </TooltipTrigger>
                                <TooltipContent className="z-[9999]">
                                    <span>Percentage</span>
                                </TooltipContent>
                                <h2 className="m-0 text-[12px] font-medium text-[#181D27] dark:text-white">
                                    {currencyNameToSymbol[instantFXFeeCurrency]}
                                    {formatCash("", instantFXFees)}
                                </h2>
                            </div>
                        </Tooltip>
                    </TooltipProvider>
                    <div className="flex items-center justify-between">
                        <h2 className="m-0 text-[12px] font-normal text-[#535862] dark:text-white">
                            Total Amount to be debited
                        </h2>
                        <h2 className="m-0 text-[12px] font-medium text-[#181D27] dark:text-white">
                            {formatCash(
                                currencyNameToSymbol[
                                    senderAccount.currencyCode
                                ],
                                Number(senderAmount) + instantFXFees,
                            )}
                        </h2>
                    </div>
                    {/* <div className="flex items-center justify-between">
                    <h2 className="m-0 text-[12px] font-normal text-[#535862] dark:text-white">
                        Estimated Arrival time
                    </h2>
                    <h2 className="m-0 text-[12px] font-medium text-[#181D27] dark:text-white">
                        24hrs
                    </h2>
                </div> */}
                </div>
            )}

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
                    disabled={disable || isLoading}
                >
                    {isLoading ? "loading..." : "Next"}
                </Button>
            </div>
        </main>
    );
};

export default TransferDetails;
