"use client";
import { useRouter } from "next/navigation";
import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import MoneyNoteIcon from "../svg_components/MoneyNoteIcon";
import RefreshIcon from "../svg_components/RefreshIcon";
import FundModal from "../modals/accounts/FundModal";
import SwapCurrencyModal from "../modals/accounts/SwapCurrencyModal";
import { useAppSelector } from "@/redux/hook";
import { getDashboardData } from "@/redux/dashboard/dashboardSlice";
import { currencyNameToSymbol } from "@/constants/currencyMaps";
import { getSwapCurrencyFields } from "@/redux/swap/swapSlice";
import useSwapCurrencyController from "@/hooks/payouts/useSwapCurrencyController";
import PayoutOTPModal from "../modals/payouts/PayoutOTPModal";
import ConfirmationModal from "../modals/confirmation/ConfirmationModal";
import SuccessIcon from "../svg_components/SuccessIcon";
import { resetSwapFully } from "@/redux/util";
import AccountBalance from "./_partial/AccountBalance";
import DetailsTransactions from "./_partial/DetailsTransactions";
import ArrowLeftIcon from "../svg_components/ArrowLeftIcon";
import DetailsAnalytics from "./_partial/DetailsAnalytics";

const cryptoCurrencies = ["USDT", "USDC"];

const Details = () => {
    const [otpModal, setOtpModal] = useState(false);
    const [fundModal, setFundModal] = useState(false);
    const [swapCurrencyModal, setSwapCurrencyModal] = useState(false);
    const [swapConfirmModal, setSwapConfirmModal] = useState(false);

    const router = useRouter();
    const { activeAccount } = useAppSelector(getDashboardData);
    const { id, currencyCode, balance, network, details } = activeAccount;

    const symbol = currencyNameToSymbol[currencyCode];
    const swapCurrencyFields = useAppSelector(getSwapCurrencyFields);

    const isNonVirtualAccount =
        !cryptoCurrencies.includes(currencyCode) && !Boolean(details);

    const {
        swapCurrencyForm,
        isApprovalSuccessful,
        approvalLoading,
        handleSuccessUpdate,
    } = useSwapCurrencyController({
        senderBalance: 0,
        destination_id: swapCurrencyFields.destination_id,
        from_amount: swapCurrencyFields.from_amount,
        from_currency: swapCurrencyFields.from_currency,
        from_network: swapCurrencyFields.from_network,
        narration: swapCurrencyFields.narration,
        source_id: swapCurrencyFields.source_id,
        to_currency: swapCurrencyFields.to_currency,
        to_network: swapCurrencyFields.to_network,
        two_fa_code: swapCurrencyFields.two_fa_code,
    });

    const handleFundModalVisibility = (status: boolean) => {
        setFundModal(status);
    };

    const handleSwapCurrencyModalVisibility = (status: boolean) => {
        setSwapCurrencyModal(status);
    };

    const handleOTPModalVisibility = (status: boolean) => {
        setOtpModal(status);
    };

    const handleSwapConfirmModalVisibility = (status: boolean) => {
        setSwapConfirmModal(status);
    };

    return (
        <div className="flex w-full flex-col gap-[32px]">
            <FundModal
                id={id}
                isOpen={fundModal}
                symbol={symbol}
                currencyCode={currencyCode}
                balance={balance}
                network={network}
                handleModalVisibility={handleFundModalVisibility}
                onOtpModalTrigger={() => setOtpModal(true)}
            />
            <SwapCurrencyModal
                isOpen={swapCurrencyModal}
                handleModalVisibility={handleSwapCurrencyModalVisibility}
                onOtpModalTrigger={() => setOtpModal(true)}
            />
            <PayoutOTPModal
                isOpen={otpModal}
                loading={approvalLoading}
                isSuccessful={isApprovalSuccessful}
                handleSuccessUpdate={handleSuccessUpdate}
                formik={swapCurrencyForm}
                onSubmit={swapCurrencyForm.handleSubmit}
                handleModalVisibility={handleOTPModalVisibility}
                onSuccessCallback={() => {
                    handleSwapConfirmModalVisibility(true);
                }}
            />
            <ConfirmationModal
                isOpen={swapConfirmModal}
                title={`Currency Swap`}
                description={`Your currency swap was successful`}
                iconBgColor="#DCFAE6"
                Icon={SuccessIcon}
                handleModalVisibility={handleSwapConfirmModalVisibility}
                callback={() => {
                    resetSwapFully();
                }}
            />
            <button
                className="flex w-auto cursor-pointer items-center gap-[10px] text-[16px] font-semibold"
                onClick={() => router.back()}
            >
                <ArrowLeftIcon strokeColor="#000" />
                Back
            </button>

            <section className="flex w-full flex-col justify-between gap-[20px] md:flex-row md:items-center">
                <AccountBalance
                    id={id}
                    currencyCode={currencyCode}
                    balance={balance}
                    network={network ?? ""}
                    isDetailsAvailable={Boolean(details)}
                />

                <div className="flex w-full items-center gap-[16px] md:mx-0 md:w-[290px]">
                    <Button
                        type="button"
                        variant={"primary"}
                        className="flex h-[50px] w-[100px] cursor-pointer items-center gap-[7px] rounded-[7px] bg-[#EAAA08] p-0 px-[10px] py-[5px] text-right font-normal text-[#fff] md:h-[42px] md:w-[100px]"
                        onClick={() => setFundModal(true)}
                        disabled={isNonVirtualAccount}
                    >
                        <MoneyNoteIcon />
                        Fund
                    </Button>

                    <Button
                        type="button"
                        className="flex h-[50px] flex-1 cursor-pointer items-center gap-[6px] rounded-[7px] border border-[#D5D7DA] bg-[#fff] p-0 px-[10px] py-[5px] text-right font-normal text-[#414651] hover:bg-[#fff] md:h-[42px] md:w-[160px] dark:border-[#22262F] dark:bg-[#0C0E12] dark:text-[#fff]"
                        onClick={() => setSwapCurrencyModal(true)}
                    >
                        <RefreshIcon />
                        Swap Currency
                    </Button>
                </div>
            </section>

            <DetailsAnalytics currency={currencyCode} source_id={id} />

            <DetailsTransactions account_id={id} />
        </div>
    );
};

export default Details;
