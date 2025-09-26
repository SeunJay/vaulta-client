"use client";
import React, { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import TiltedSendIcon from "../svg_components/TiltedSendIcon";
import RefreshIcon from "../svg_components/RefreshIcon";
import CreateAccountModal from "../modals/dashboard/CreateAccountModal";
import SuccessIcon from "../svg_components/SuccessIcon";
import ConfirmationModal from "../modals/confirmation/ConfirmationModal";
import AccountsContainer from "./AccountsContainer";
import ExchangeRatesContainer from "./ExchangeRatesContainer";
import RecentActivityContainer from "./RecentActivityContainer";
import BalanceCard from "./_partial/BalanceCard";
import useFetchAllAccounts from "@/hooks/accounts/useFetchAllAccounts";
import FundModal from "../modals/accounts/FundModal";
import { useAppDispatch, useAppSelector } from "@/redux/hook";
import {
    getDashboardData,
    updateActiveAccount,
} from "@/redux/dashboard/dashboardSlice";
import SwapCurrencyModal from "../modals/accounts/SwapCurrencyModal";
import { currencyNameToSymbol } from "@/constants/currencyMaps";
import { useRouter } from "next/navigation";
import { getSwapCurrencyFields } from "@/redux/swap/swapSlice";
import useSwapCurrencyController from "@/hooks/payouts/useSwapCurrencyController";
import PayoutOTPModal from "../modals/payouts/PayoutOTPModal";
import { resetSwapFully } from "@/redux/util";

const Dashboard = () => {
    const [otpModal, setOtpModal] = useState(false);
    const [isAccountBalanceVisible, setIsAccountBalanceVisible] =
        useState(false);
    const [fundModal, setFundModal] = useState(false);
    const [swapCurrencyModal, setSwapCurrencyModal] = useState(false);
    const [isCreateAcctModalOpen, setIsCreateAcctModalOpen] = useState(false);
    const [confirmModal, setConfirmModal] = useState(false);
    const [swapConfirmModal, setSwapConfirmModal] = useState(false);
    const router = useRouter();

    const { allAccounts, isLoading, isAccounts } = useFetchAllAccounts();

    const { activeAccount } = useAppSelector(getDashboardData);
    const { id, currencyCode, balance, network } = activeAccount;

    const symbol = currencyNameToSymbol[currencyCode];

    const dispatch = useAppDispatch();
    const swapCurrencyFields = useAppSelector(getSwapCurrencyFields);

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

    useEffect(() => {
        if (!currencyCode && allAccounts.length > 0) {
            const firstAccount = allAccounts[0];

            dispatch(
                updateActiveAccount({
                    id: firstAccount?.id,
                    currencyCode: firstAccount?.currency,
                    balance: firstAccount?.balance,
                    network: firstAccount?.network ?? "",
                    wallet_address: firstAccount?.wallet_address ?? "",
                    details: firstAccount.details,
                }),
            );
        }
    }, [allAccounts]);

    const handleModalVisibility = (status: boolean) => {
        setIsCreateAcctModalOpen(status);
    };

    const handleFundModalVisibility = (status: boolean) => {
        setFundModal(status);
    };

    const handleSwapCurrencyModalVisibility = (status: boolean) => {
        setSwapCurrencyModal(status);
    };

    const handleConfirmModalVisibility = (status: boolean) => {
        setConfirmModal(status);
    };

    const handleSwapConfirmModalVisibility = (status: boolean) => {
        setSwapConfirmModal(status);
    };

    const handleOTPModalVisibility = (status: boolean) => {
        setOtpModal(status);
    };

    return (
        <div className="flex h-full w-full flex-col gap-[24px]">
            <CreateAccountModal
                isOpen={isCreateAcctModalOpen}
                handleModalVisibility={handleModalVisibility}
                handleConfirmModalVisibility={handleConfirmModalVisibility}
            />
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
            <ConfirmationModal
                isOpen={confirmModal}
                title={`Account Request`}
                description={`Your account request has been successfully sent.`}
                iconBgColor="#DCFAE6"
                Icon={SuccessIcon}
                handleModalVisibility={handleConfirmModalVisibility}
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

            <BalanceCard
                isLoading={isLoading}
                isAccounts={isAccounts}
                allAccounts={allAccounts}
                isAccountBalanceVisible={isAccountBalanceVisible}
                toggleBalanceVisibility={() =>
                    setIsAccountBalanceVisible(v => !v)
                }
                onCreateAccount={() => setIsCreateAcctModalOpen(true)}
                onFundAccount={() => setFundModal(true)}
                onSwapCurrency={() => setSwapCurrencyModal(true)}
            />

            {isAccounts ? (
                <div className="flex w-full gap-[16px] lg:hidden">
                    <Button
                        type="button"
                        className="h-[50px] flex-1 cursor-pointer items-center gap-[7px] rounded-[7px] border border-[#D5D7DA] bg-[#fff] p-0 px-[18px] py-[5px] text-right font-normal text-[#414651] hover:bg-[#fff] md:flex md:h-[55px] xl:h-[50px] dark:border-[#373A41] dark:bg-[#000] dark:text-[#fff]"
                        onClick={() => {
                            setSwapCurrencyModal(true);
                        }}
                    >
                        <RefreshIcon />
                        Swap Currency
                    </Button>

                    {/* <Button
                        type="button"
                        className="h-[50px] flex-1 cursor-pointer items-center gap-[7px] rounded-[7px] border border-[#D5D7DA] bg-[#fff] p-0 px-[18px] py-[5px] text-right font-normal text-[#414651] hover:bg-[#fff] md:flex md:h-[55px] xl:h-[50px] dark:border-[#373A41] dark:bg-[#000] dark:text-[#fff]"
                        onClick={() => router.push("/fx-transfers")}
                    >
                        <TiltedSendIcon />
                        Instant FX
                    </Button> */}
                </div>
            ) : null}

            <AccountsContainer
                isLoading={isLoading}
                allAccounts={allAccounts}
            />
            <ExchangeRatesContainer />
            <RecentActivityContainer />
        </div>
    );
};

export default Dashboard;
