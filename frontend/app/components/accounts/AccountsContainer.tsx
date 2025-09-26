"use client";
import React from "react";
import { Skeleton } from "@/components/ui/skeleton";
import useFetchAllAccounts from "@/hooks/accounts/useFetchAllAccounts";
import AccountCard from "./_partial/AccountCard";
import { currencyNameToSymbol } from "@/constants/currencyMaps";
import { useAppDispatch, useAppSelector } from "@/redux/hook";
import {
    getDashboardData,
    updateActiveAccount,
} from "@/redux/dashboard/dashboardSlice";
import BankIcon from "../svg_components/BankIcon";

const AccountsContainer = () => {
    const { allAccounts, isLoading } = useFetchAllAccounts();
    const { activeAccount } = useAppSelector(getDashboardData);
    const dispatch = useAppDispatch();

    return (
        <div className="h-auto w-full">
            {isLoading ? (
                <div className="grid h-auto w-full grid-cols-1 gap-[16px] gap-x-[16px] md:grid-cols-3 2xl:grid-cols-3">
                    {Array.from({ length: 6 }).map((_, i) => (
                        <Skeleton key={i} className="h-[96px] min-w-[240px]" />
                    ))}
                </div>
            ) : !isLoading && allAccounts.length > 0 ? (
                <div className="grid h-auto w-full grid-cols-1 gap-[16px] gap-x-[16px] md:grid-cols-3 2xl:grid-cols-3">
                    {allAccounts.length > 0 &&
                        allAccounts.map(
                            (
                                {
                                    id,
                                    currency,
                                    balance,
                                    network,
                                    wallet_address,
                                    details,
                                },
                                i,
                            ) => (
                                <AccountCard
                                    key={i}
                                    id={id}
                                    currencyCode={currency}
                                    network={network || ""}
                                    symbol={currencyNameToSymbol[currency]}
                                    balance={balance}
                                    allAccounts={allAccounts}
                                    isActive={activeAccount.id === id}
                                    isDetailsAvailable={Boolean(details)}
                                    onClick={() => {
                                        dispatch(
                                            updateActiveAccount({
                                                id,
                                                currencyCode: currency,
                                                balance,
                                                network: network ?? "",
                                                wallet_address:
                                                    wallet_address ?? "",
                                                details,
                                            }),
                                        );
                                    }}
                                />
                            ),
                        )}
                </div>
            ) : (
                <section className="mx-auto flex h-[200px] items-center justify-center">
                    <div className="flex h-auto w-fit flex-col items-center gap-[24px]">
                        <div className="flex flex-col items-center gap-[16px]">
                            <div className="flex h-[48px] w-[48px] items-center justify-center rounded-[10px] border border-[#D5D7DA]">
                                <BankIcon />
                            </div>

                            <div className="flex flex-col gap-[8px]">
                                <h2 className="m-0 text-center text-[16px] font-semibold text-[#181D27] dark:text-white">
                                    No accounts yet
                                </h2>
                                <p className="m-0 text-center text-[14px] text-[#535862]">
                                    All your accounts will appear here
                                </p>
                            </div>
                        </div>
                    </div>
                </section>
            )}
        </div>
    );
};

export default AccountsContainer;
