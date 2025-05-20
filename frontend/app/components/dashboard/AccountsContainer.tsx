import Link from "next/link";
import React, { use, useState } from "react";
import AccountBalanceCard from "./_partial/AccountBalanceCard";
import YellowArrowRightIcon from "../svg_components/YellowArrowRightIcon";
import Skeleton from "react-loading-skeleton";
import "react-loading-skeleton/dist/skeleton.css";
import { currencyNameToSymbol } from "@/constants/currencyMaps";
import { FormattedAccount } from "@/apiSlices/accounts/accountsAPI.types";
import ViewAllAccountsModal from "../modals/accounts/ViewAllAccountsModal";
import { useAppDispatch, useAppSelector } from "@/redux/hook";
import {
    getDashboardData,
    updateActiveAccount,
} from "@/redux/dashboard/dashboardSlice";

interface Props {
    allAccounts: FormattedAccount[];
    isLoading: boolean;
}

const AccountsContainer = ({ allAccounts, isLoading }: Props) => {
    const [modalOpen, setModalOpen] = useState(false);
    const { activeAccount } = useAppSelector(getDashboardData);

    const dispatch = useAppDispatch();

    const handleModalVisibility = (status: boolean) => {
        setModalOpen(status);
    };

    return (
        <section className="flex w-full flex-col gap-[8px]">
            <ViewAllAccountsModal
                isOpen={modalOpen}
                allAccounts={allAccounts}
                handleModalVisibility={handleModalVisibility}
            />
            <div className="flex items-center justify-between">
                {isLoading ? (
                    <>
                        <Skeleton
                            containerClassName="w-[100px] h-[14px]"
                            height={14}
                            baseColor="#f1f1f1"
                        />

                        <Skeleton
                            containerClassName="w-[50px] h-[14px]"
                            height={14}
                            baseColor="#f1f1f1"
                        />
                    </>
                ) : !isLoading && allAccounts.length > 0 ? (
                    <>
                        <h2 className="m-0 text-[14px] font-semibold text-[#181D27] dark:text-[#fff]">
                            Accounts
                        </h2>

                        <Link
                            href={"/accounts"}
                            className="flex cursor-pointer gap-[8px] text-[14px] font-medium text-[#535862] dark:text-[#fff]"
                        >
                            See All
                            <span className="flex h-[20px] w-[20px] items-center justify-center rounded-full bg-[#FEF7C3]">
                                <YellowArrowRightIcon />
                            </span>
                        </Link>
                    </>
                ) : null}
            </div>

            {/* grid w-full grid-cols-2 gap-[16px] overflow-auto md:grid-cols-3 lg:grid-cols-4 */}

            <div className="no-scrollbar flex w-full flex-row gap-[16px] overflow-x-auto">
                {isLoading ? (
                    Array.from({ length: 6 }).map((_, i) => (
                        <Skeleton
                            key={i}
                            containerClassName="min-w-[240px] h-[96px]"
                            height={96}
                            baseColor="#f1f1f1"
                        />
                    ))
                ) : (
                    <>
                        {allAccounts.length > 0 &&
                            allAccounts.map((acct, i) => (
                                <AccountBalanceCard
                                    key={i}
                                    id={acct.id}
                                    currencyCode={acct.currency}
                                    symbol={currencyNameToSymbol[acct.currency]}
                                    balance={acct.balance}
                                    isActive={activeAccount.id === acct.id}
                                    onClick={() => {
                                        dispatch(
                                            updateActiveAccount({
                                                id: acct.id,
                                                currencyCode: acct.currency,
                                                balance: acct.balance,
                                            }),
                                        );
                                    }}
                                />
                            ))}
                    </>
                )}
            </div>
        </section>
    );
};

export default AccountsContainer;
