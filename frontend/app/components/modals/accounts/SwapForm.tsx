import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
    Tooltip,
    TooltipContent,
    TooltipProvider,
    TooltipTrigger,
} from "@/components/ui/tooltip";
import { motion, useAnimation } from "framer-motion";
import { Button } from "@/components/ui/button";
import FXCurrencyInput from "@/components/form/input/FXCurrencyInput";
import useFetchAllAccounts from "@/hooks/accounts/useFetchAllAccounts";
import { useAppDispatch, useAppSelector } from "@/redux/hook";
import { getDashboardData } from "@/redux/dashboard/dashboardSlice";
import SwitchVerticalIcon from "@/components/svg_components/SwitchVerticalIcon";
import { parseCurrencyString } from "@/lib/utils";
import useExchangeRates from "@/hooks/dashboard/useExchangeRates";
import { updateSwapCurrencyFields } from "@/redux/swap/swapSlice";
import formatCash from "@/lib/formatCash";
import OrangeIcon from "@/components/svg_components/OrangeIcon";
import InfoIcon from "@/components/svg_components/InfoIcon";

interface FXAccount {
    id: string;
    currencyCode: string;
    balance: string;
    network: string;
}

interface Props {
    handleModalVisibility: (status: boolean) => void;
    onOtpModalTrigger: () => void;
    popoverContainer?: React.RefObject<HTMLElement | null>;
}

const SwapForm = ({ onOtpModalTrigger, handleModalVisibility }: Props) => {
    const [disable, setDisable] = useState(true);
    const controls = useAnimation();
    const { activeAccount } = useAppSelector(getDashboardData);
    const { allAccounts } = useFetchAllAccounts();
    const [lastEdited, setLastEdited] = useState<"sender" | "receiver">(
        "sender",
    );

    const dispatch = useAppDispatch();

    const initialAccount: FXAccount = useMemo(
        () => ({
            id: activeAccount.id,
            currencyCode: activeAccount.currencyCode,
            balance: activeAccount.balance,
            network: activeAccount.network,
        }),
        [activeAccount],
    );

    const otherDifferentAccount = allAccounts.find(
        account => account.currency !== activeAccount.currencyCode,
    );

    const initialSecondAccount: FXAccount = useMemo(
        () => ({
            id: otherDifferentAccount ? otherDifferentAccount.id : "",
            currencyCode: otherDifferentAccount
                ? otherDifferentAccount.currency
                : "",
            balance: otherDifferentAccount ? otherDifferentAccount.balance : "",
            network: otherDifferentAccount ? otherDifferentAccount.network : "",
        }),
        [activeAccount],
    );

    const [senderAccount, setSenderAccount] =
        useState<FXAccount>(initialAccount);
    const [receiverAccount, setReceiverAccount] =
        useState<FXAccount>(initialSecondAccount);
    const [senderAmount, setSenderAmount] = useState("0");
    const [receiverAmount, setReceiverAmount] = useState("0");

    const [myBalance, setMyBalance] = useState(() =>
        parseCurrencyString(initialAccount.balance),
    );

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

    // Update form values when sender/receiver accounts change
    useEffect(() => {
        setMyBalance(parseCurrencyString(senderAccount.balance));
    }, [senderAccount]);

    const updateAccount = (accountId: string): FXAccount | null => {
        const found = allAccounts.find(a => a.id === accountId);
        return found
            ? {
                  id: found.id,
                  currencyCode: found.currency,
                  balance: found.balance,
                  network: found.network || "",
              }
            : null;
    };

    const handleSenderAccountChange = useCallback(
        (id: string) => {
            const updated = updateAccount(id);
            if (!updated) return;
            setSenderAccount(updated);
            setMyBalance(parseCurrencyString(updated.balance));
        },
        [allAccounts],
    );

    const handleReceiverAccountChange = useCallback(
        (id: string) => {
            const updated = updateAccount(id);
            if (!updated) return;
            setReceiverAccount(updated);
        },
        [allAccounts],
    );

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
        setSenderAccount(receiverAccount);
        setReceiverAccount(senderAccount);

        controls
            .start({
                rotate: 360,
                transition: { duration: 0.5, ease: "linear" },
            })
            .then(() => controls.set({ rotate: 0 }));
    }, [senderAccount, receiverAccount, controls]);

    const handleClose = () => handleModalVisibility(false);

    useEffect(() => {
        const isSenderAmountPositive = Number(senderAmount) > 0;
        const isBalanceSufficient =
            parseCurrencyString(senderAccount.balance) >=
            parseFloat(senderAmount);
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

    const handleSubmit = () => {
        const payload = {
            source_id: senderAccount.id,
            destination_id: receiverAccount.id,
            from_amount: Number(senderAmount),
            from_currency: senderAccount.currencyCode,
            to_currency: receiverAccount.currencyCode,
            from_network: senderAccount.network,
            to_network: receiverAccount.network,
            two_fa_code: "",
            narration: "",
        };
        dispatch(updateSwapCurrencyFields(payload));
        onOtpModalTrigger();
        handleClose();
    };

    return (
        <TooltipProvider>
            <section className="no-scrollbar mt-[20px] flex h-[250px] w-full flex-col gap-[20px] overflow-y-auto md:h-auto">
                <div className="relative flex flex-col gap-[12px]">
                    <FXCurrencyInput
                        labelText="Send from"
                        account={senderAccount}
                        accounts={allAccounts}
                        onChange={handleSenderAccountChange}
                        amount={senderAmount}
                        onAmountChange={handleSenderAmountChange}
                        otherSelectedCurrency={receiverAccount.currencyCode}
                    />

                    <FXCurrencyInput
                        labelText="Send to"
                        account={receiverAccount}
                        accounts={allAccounts}
                        onChange={handleReceiverAccountChange}
                        amount={receiverAmount}
                        onAmountChange={handleReceiverAmountChange}
                        otherSelectedCurrency={senderAccount.currencyCode}
                        isHideBalance={false}
                    />

                    <motion.span
                        className="absolute top-[37%] left-[40%] z-10 flex h-[50px] w-[50px] cursor-pointer items-center justify-center rounded-full border-3 border-[#E9EAEB] bg-[#F5F5F5] md:left-[45%] dark:border-[#373A41] dark:bg-[#0C0E12]"
                        animate={controls}
                        onClick={handleSwap}
                    >
                        <SwitchVerticalIcon />
                    </motion.span>
                </div>

                <div className="flex h-[42px] w-full items-center justify-between rounded-[8px] border border-[#E9EAEB] p-[10px] dark:border-[#373A41]">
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
                    <p className="text-[12px] leading-[18px] font-medium text-[#181D27]">
                        {formattedRateText}
                    </p>
                </div>
                <div className="flex w-full flex-col gap-[8px]">
                    <div className="flex justify-between">
                        <Tooltip>
                            <div className="flex items-center gap-[4px]">
                                <InfoIcon
                                    strokeColor="#D5D7DA"
                                    width="14"
                                    height="14"
                                />

                                <TooltipTrigger asChild>
                                    <button className="cursor-pointer text-[12px] text-[#535862] dark:text-white">
                                        Fee
                                    </button>
                                </TooltipTrigger>
                                <TooltipContent className="z-[9999]">
                                    <span>Percentage</span>
                                </TooltipContent>
                            </div>
                        </Tooltip>

                        <span className="text-[12px] font-medium text-[#181D27] dark:text-white">
                            {/* {currencyNameToSymbol[senderAccount.currencyCode]}10 */}
                        </span>
                    </div>
                    <div className="flex justify-between">
                        <span className="text-[12px] text-[#535862] dark:text-white">
                            Total Amount Receivable
                        </span>

                        {Number(senderAmount) > 0 && (
                            <span className="text-[12px] font-medium text-[#181D27] dark:text-white">
                                {receiverAmount}
                                {receiverAccount.currencyCode}
                            </span>
                        )}
                    </div>
                </div>

                <div className="mx-auto mt-[12px] flex w-full flex-col-reverse items-center gap-4 md:flex-row md:gap-5">
                    <Button
                        variant="ghost"
                        className="h-[50px] w-full flex-1 rounded-[7px] border border-[#D5D7DA] text-[#414651] dark:border-[#0C0E12] dark:bg-[#0C0E12] dark:text-white"
                        type="button"
                        onClick={handleClose}
                    >
                        Cancel
                    </Button>
                    <Button
                        type="button"
                        variant="primary"
                        className="h-[50px] w-full flex-1 rounded-[7px] bg-[#EAAA08] text-white"
                        onClick={handleSubmit}
                        disabled={disable}
                    >
                        Swap
                    </Button>
                </div>
            </section>
        </TooltipProvider>
    );
};

export default SwapForm;
