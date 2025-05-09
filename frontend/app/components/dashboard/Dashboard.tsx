"use client";
import React, { useMemo, useState } from "react";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import EyeIcon from "../svg_components/EyeIcon";
import CrossedEyeIcon from "../svg_components/CrossedEyeIcon";
import PlusIcon from "../svg_components/PlusIcon";
import MoneyNoteIcon from "../svg_components/MoneyNoteIcon";
import TiltedSendIcon from "../svg_components/TiltedSendIcon";
import RefreshIcon from "../svg_components/RefreshIcon";
import { countryNameToFlagMap } from "@/constants/maps";
import CreateAccountModal from "../modals/dashboard/CreateAccountModal";
import SuccessIcon from "../svg_components/SuccessIcon";
import ConfirmationModal from "../modals/confirmation/ConfirmationModal";
import AccountsContainer from "./AccountsContainer";
import ExchangeRatesContainer from "./ExchangeRatesContainer";
import RecentActivityContainer from "./RecentActivityContainer";
import { useFetchCryptoWalletsQuery } from "@/apiSlices/crypto-wallet/cryptoWalletAPISlice";
import Skeleton from "react-loading-skeleton";
import "react-loading-skeleton/dist/skeleton.css";

const SkeletonItem = () => (
    <div className="flex items-center gap-0 md:gap-[16px]">
        <Skeleton
            containerClassName="w-[100px]"
            height={42}
            baseColor="#f1f1f1"
        />
        <Skeleton
            containerClassName="w-[100px] hidden md:block"
            height={42}
            baseColor="#f1f1f1"
        />
        <Skeleton
            containerClassName="w-[100px] hidden md:block"
            height={42}
            baseColor="#f1f1f1"
        />
    </div>
);

const Dashboard = () => {
    const [isAccountBalanceVisible, setIsAccountBalanceVisible] =
        useState(false);
    const [isCreateAcctModalOpen, setIsCreateAcctModalOpen] = useState(false);
    const [confirmModal, setConfirmModal] = useState(false);

    const { data, isFetching } = useFetchCryptoWalletsQuery(null);

    const isAccounts = useMemo(() => {
        if (!data) return false;
        return data?.data?.crypto_wallets?.length > 0;
    }, [data]);

    const handleModalVisibility = (status: boolean) => {
        setIsCreateAcctModalOpen(status);
    };

    const handleConfirmModalVisibility = (status: boolean) => {
        setConfirmModal(status);
    };

    const country = "Nigeria";

    const renderCreateAccountModal = () => {
        const modal = (
            <CreateAccountModal
                isOpen={isCreateAcctModalOpen}
                handleModalVisibility={handleModalVisibility}
                handleConfirmModalVisibility={handleConfirmModalVisibility}
            />
        );

        return modal;
    };

    const renderConfirmModal = () => {
        const modal = (
            <ConfirmationModal
                isOpen={confirmModal}
                title={`Account Created`}
                description={`Your virtual account has been successfully created.`}
                iconBgColor="#DCFAE6"
                Icon={SuccessIcon}
                handleModalVisibility={handleConfirmModalVisibility}
            />
        );

        return modal;
    };

    return (
        <div className="flex h-full w-full flex-col gap-[24px]">
            {renderCreateAccountModal()}
            {renderConfirmModal()}
            {isFetching ? (
                <Skeleton
                    containerClassName="w-full h-[146px]"
                    height={146}
                    baseColor="#f1f1f1"
                />
            ) : (
                <section className="dark-wavy-bg flex h-[146px] w-full items-center justify-between rounded-[12px] border p-[15px] lg:p-[20px]">
                    <div className="flex h-[59px] flex-col gap-[12px]">
                        <div className="items-cent flex gap-[7px]">
                            {isAccounts && data?.data.crypto_wallets && (
                                <span className="flex h-[20px] w-[20px] items-center justify-center rounded-full">
                                    <Image
                                        src={`data:image/png;base64,${countryNameToFlagMap[data?.data.crypto_wallets[0].display_symbol]}`}
                                        alt="country flag"
                                        width={20}
                                        height={20}
                                        className="h-[20px] w-[20px] rounded-full"
                                    />
                                </span>
                            )}
                            <button
                                className="m-0 flex cursor-pointer items-center gap-2 text-[12px] font-normal text-[#D5D7DA]"
                                onClick={() => {
                                    setIsAccountBalanceVisible(
                                        !isAccountBalanceVisible,
                                    );
                                }}
                            >
                                Available Balance
                                {isAccountBalanceVisible ? (
                                    <EyeIcon />
                                ) : (
                                    <CrossedEyeIcon />
                                )}
                            </button>
                        </div>

                        {isAccountBalanceVisible ? (
                            <p className="m-0 text-[24px] leading-[120%] text-[#fff]">
                                0.00
                            </p>
                        ) : (
                            <p className="m-0 text-[24px] leading-[120%] text-[#fff]">
                                ****
                            </p>
                        )}
                    </div>
                    {isAccounts ? (
                        <div className="flex items-center gap-0 md:gap-[16px]">
                            <Button
                                type="button"
                                className="flex h-[50px] w-[100px] cursor-pointer items-center gap-[7px] rounded-[7px] bg-[#EAAA08] p-0 px-[10px] py-[5px] text-right font-normal text-[#fff] hover:bg-[#EAAA08] md:h-[42px]"
                            >
                                <MoneyNoteIcon />
                                Fund
                            </Button>

                            <Button
                                type="button"
                                className="hidden h-[50px] w-auto cursor-pointer items-center gap-[7px] rounded-[7px] bg-[#fff] p-0 px-[18px] py-[5px] text-right font-normal text-[#414651] hover:bg-[#fff] md:flex md:h-[42px]"
                            >
                                <RefreshIcon />
                                Swap Currency
                            </Button>

                            <Button
                                type="button"
                                className="hidden h-[50px] w-auto cursor-pointer items-center gap-[7px] rounded-[7px] bg-[#fff] p-0 px-[18px] py-[5px] text-right font-normal text-[#414651] hover:bg-[#fff] md:flex md:h-[42px]"
                            >
                                <TiltedSendIcon />
                                Instant FX
                            </Button>
                        </div>
                    ) : (
                        <Button
                            type="button"
                            className="flex h-[50px] w-[160px] cursor-pointer items-center gap-[6px] rounded-[7px] bg-[#EAAA08] p-0 px-[10px] py-[5px] text-right font-normal text-[#fff] hover:bg-[#EAAA08] md:h-[42px] md:w-[175px]"
                            onClick={() => setIsCreateAcctModalOpen(true)}
                        >
                            <PlusIcon strokeColor="#FDE272" />
                            Create Account
                        </Button>
                    )}
                </section>
            )}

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

            <AccountsContainer />
            <ExchangeRatesContainer />
            <RecentActivityContainer />
        </div>
    );
};

export default Dashboard;
