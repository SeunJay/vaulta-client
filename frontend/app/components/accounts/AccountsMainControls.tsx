"use client";
import React, { useState } from "react";
import AccountCard from "./_partial/AccountCard";
import { Button } from "@/components/ui/button";
import MoneyNoteIcon from "../svg_components/MoneyNoteIcon";
import PlusIcon from "../svg_components/PlusIcon";
import CreateAccountModal from "../modals/dashboard/CreateAccountModal";
import ConfirmationModal from "../modals/confirmation/ConfirmationModal";
import SuccessIcon from "../svg_components/SuccessIcon";
import FundModal from "../modals/accounts/FundModal";
import useFetchAllAccounts from "@/hooks/accounts/useFetchAllAccounts";
import { useAppSelector } from "@/redux/hook";
import { getDashboardData } from "@/redux/dashboard/dashboardSlice";
import { currencyNameToSymbol } from "@/constants/currencyMaps";

const account = {
    currencyCode: "USD",
    symbol: "$",
    balance: "27,050.35",
};

const AccountsMainControls = () => {
    const [fundModal, setFundModal] = useState(false);
    const [createAccountModal, setCreateAccountModal] = useState(false);
    const [confirmModal, setConfirmModal] = useState(false);

    const { activeAccount } = useAppSelector(getDashboardData);
    const { currencyCode, balance, id } = activeAccount;

    const symbol = currencyNameToSymbol[currencyCode];

    const { allAccounts } = useFetchAllAccounts();

    const handleModalVisibility = (status: boolean) => {
        setCreateAccountModal(status);
    };
    const handleFundModalVisibility = (status: boolean) => {
        setFundModal(status);
    };

    const handleConfirmModalVisibility = (status: boolean) => {
        setConfirmModal(status);
    };

    return (
        <section className="flex w-full flex-col items-start justify-between gap-[24px] md:flex-row md:items-center">
            <FundModal
                isOpen={fundModal}
                symbol={symbol}
                currencyCode={currencyCode}
                balance={balance}
                handleModalVisibility={handleFundModalVisibility}
            />

            <CreateAccountModal
                isOpen={createAccountModal}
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

            <h2 className="m-0 text-[16px] leading-[24px] font-semibold text-[#181D27] dark:text-white">
                All Accounts
            </h2>
            {/* <AccountCard
                id={id}
                currencyCode={currencyCode}
                symbol={symbol}
                balance={balance}
                allAccounts={allAccounts}
            /> */}

            <div className="flex w-full items-center gap-[16px] md:mx-0 md:w-[290px]">
                <Button
                    type="button"
                    variant={"primary"}
                    className="flex h-[50px] flex-1 cursor-pointer items-center gap-[7px] rounded-[7px] bg-[#EAAA08] p-0 px-[10px] py-[5px] text-right font-normal text-[#fff] md:h-[42px] md:w-[100px]"
                    onClick={() => setFundModal(true)}
                >
                    <MoneyNoteIcon />
                    Fund
                </Button>

                <Button
                    type="button"
                    className="flex h-[50px] flex-1 cursor-pointer items-center gap-[6px] rounded-[7px] border border-[#D5D7DA] bg-[#fff] p-0 px-[10px] py-[5px] text-right font-normal text-[#414651] hover:bg-[#fff] md:h-[42px] md:w-[160px] dark:border-[#22262F] dark:bg-[#0C0E12] dark:text-[#fff]"
                    onClick={() => setCreateAccountModal(true)}
                >
                    <PlusIcon strokeColor="#A4A7AE" />
                    Request Account
                </Button>
            </div>
        </section>
    );
};

export default AccountsMainControls;
