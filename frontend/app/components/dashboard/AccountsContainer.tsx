import Link from "next/link";
import React, { useMemo } from "react";
import AccountBalanceCard from "./_partial/AccountBalanceCard";
import YellowArrowRightIcon from "../svg_components/YellowArrowRightIcon";
import { useFetchCryptoWalletsQuery } from "@/apiSlices/crypto-wallet/cryptoWalletAPISlice";
import Skeleton from "react-loading-skeleton";
import "react-loading-skeleton/dist/skeleton.css";
import { currencyNameToSymbol } from "@/constants/currencyMaps";
import { useFetchAccountsQuery } from "@/apiSlices/accounts/accountAPISlice";
import { FormattedAccount } from "@/apiSlices/accounts/accountsAPI.types";


const AccountsContainer = () => {
    const { data, isFetching } = useFetchCryptoWalletsQuery(null);
    const { data: accountsResponse, isFetching: accountsLoading } =
        useFetchAccountsQuery(null);

    let allAccounts: FormattedAccount[] = [];

    const cryptoWallets = useMemo(() => {
        if (!data) return [];

        return data.accounts;
    }, [data]);

    const regularAccounts = useMemo(() => {
        if (!accountsResponse) return [];

        return accountsResponse.accounts;
    }, [accountsResponse]);

    allAccounts = [...regularAccounts, ...cryptoWallets].slice(0, 4);

    return (
        <section className="flex w-full flex-col gap-[8px]">
            <div className="flex items-center justify-between">
                {isFetching ? (
                    <Skeleton
                        containerClassName="w-[100px] h-[14px]"
                        height={14}
                        baseColor="#f1f1f1"
                    />
                ) : (
                    <h2 className="m-0 text-[14px] font-semibold text-[#181D27] dark:text-[#fff]">
                        Accounts
                    </h2>
                )}

                {isFetching ? (
                    <Skeleton
                        containerClassName="w-[50px] h-[14px]"
                        height={14}
                        baseColor="#f1f1f1"
                    />
                ) : (
                    <Link
                        href={"/accounts"}
                        className="flex gap-[8px] text-[14px] font-medium text-[#535862] dark:text-[#fff]"
                    >
                        See All
                        <span className="flex h-[20px] w-[20px] items-center justify-center rounded-full bg-[#FEF7C3]">
                            <YellowArrowRightIcon />
                        </span>
                    </Link>
                )}
            </div>

            <div className="grid w-full grid-cols-2 gap-[16px] md:grid-cols-3 lg:grid-cols-4">
                {isFetching || accountsLoading ? (
                    Array.from({ length: 4 }).map((_, i) => (
                        <Skeleton
                            key={i}
                            containerClassName="w-full h-[96px]"
                            height={96}
                            baseColor="#f1f1f1"
                        />
                    ))
                ) : (
                    <>
                        {allAccounts.map((acct, i) => (
                            <AccountBalanceCard
                                key={i}
                                currencyCode={acct.currency}
                                symbol={currencyNameToSymbol[acct.currency]}
                                balance={acct.balance}
                            />
                        ))}
                    </>
                )}
            </div>
        </section>
    );
};

export default AccountsContainer;
