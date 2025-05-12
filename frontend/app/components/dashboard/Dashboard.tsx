"use client";
import React, { useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import TiltedSendIcon from "../svg_components/TiltedSendIcon";
import RefreshIcon from "../svg_components/RefreshIcon";
import CreateAccountModal from "../modals/dashboard/CreateAccountModal";
import SuccessIcon from "../svg_components/SuccessIcon";
import ConfirmationModal from "../modals/confirmation/ConfirmationModal";
import AccountsContainer from "./AccountsContainer";
import ExchangeRatesContainer from "./ExchangeRatesContainer";
import RecentActivityContainer from "./RecentActivityContainer";
import { useFetchCryptoWalletsQuery } from "@/apiSlices/crypto-wallet/cryptoWalletAPISlice";
import { useFetchAccountsQuery } from "@/apiSlices/accounts/accountAPISlice";
import BalanceCard from "./_partial/BalanceCard";

const Dashboard = () => {
    const [isAccountBalanceVisible, setIsAccountBalanceVisible] =
        useState(false);
    const [isCreateAcctModalOpen, setIsCreateAcctModalOpen] = useState(false);
    const [confirmModal, setConfirmModal] = useState(false);

    const { data, isFetching } = useFetchCryptoWalletsQuery(null);
    const { data: accountsResponse, isFetching: accountsLoading } =
        useFetchAccountsQuery(null);

    const cryptoWallets = useMemo(() => data?.accounts || [], [data]);

    const regularAccounts = useMemo(
        () => accountsResponse?.accounts || [],
        [accountsResponse],
    );

    const allAccounts = useMemo(() => {
        return [...regularAccounts, ...cryptoWallets].slice(0, 4);
    }, [regularAccounts, cryptoWallets]);

    const isAccounts = useMemo(() => allAccounts.length > 0, [allAccounts]);

    const handleModalVisibility = (status: boolean) => {
        setIsCreateAcctModalOpen(status);
    };

    const handleConfirmModalVisibility = (status: boolean) => {
        setConfirmModal(status);
    };

    const isLoading = isFetching || accountsLoading;

    return (
        <div className="flex h-full w-full flex-col gap-[24px]">
            <CreateAccountModal
                isOpen={isCreateAcctModalOpen}
                handleModalVisibility={handleModalVisibility}
                handleConfirmModalVisibility={handleConfirmModalVisibility}
            />
            <ConfirmationModal
                isOpen={confirmModal}
                title={`Account Created`}
                description={`Your virtual account has been successfully created.`}
                iconBgColor="#DCFAE6"
                Icon={SuccessIcon}
                handleModalVisibility={handleConfirmModalVisibility}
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
            />

            {isAccounts ? (
                <div className="flex w-full gap-[16px] lg:hidden">
                    <Button
                        type="button"
                        className="h-[50px] flex-1 cursor-pointer items-center gap-[7px] rounded-[7px] border border-[#D5D7DA] bg-[#fff] p-0 px-[18px] py-[5px] text-right font-normal text-[#414651] hover:bg-[#fff] md:flex md:h-[55px] xl:h-[50px] dark:border-[#373A41] dark:bg-[#000] dark:text-[#fff]"
                    >
                        <RefreshIcon />
                        Swap Currency
                    </Button>

                    <Button
                        type="button"
                        className="h-[50px] flex-1 cursor-pointer items-center gap-[7px] rounded-[7px] border border-[#D5D7DA] bg-[#fff] p-0 px-[18px] py-[5px] text-right font-normal text-[#414651] hover:bg-[#fff] md:flex md:h-[55px] xl:h-[50px] dark:border-[#373A41] dark:bg-[#000] dark:text-[#fff]"
                    >
                        <TiltedSendIcon />
                        Instant FX
                    </Button>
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
