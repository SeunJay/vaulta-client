import Link from "next/link";
import React from "react";
import AccountBalanceCard from "./_partial/AccountBalanceCard";
import YellowArrowRightIcon from "../svg_components/YellowArrowRightIcon";
import { useFetchCryptoWalletsQuery } from "@/apiSlices/crypto-wallet/cryptoWalletAPISlice";
import Skeleton from "react-loading-skeleton";
import "react-loading-skeleton/dist/skeleton.css";

const acctBalances = [
    {
        currencyCode: "USD",
        symbol: "$",
        balance: "27,050.35",
    },
    {
        currencyCode: "GBP",
        symbol: "£",
        balance: "27,050.35",
    },
    {
        currencyCode: "NGN",
        symbol: "₦",
        balance: "27,050.35",
    },
    {
        currencyCode: "CAD",
        symbol: "$",
        balance: "27,050.35",
    },
];

const SkeletonItem = () => (
    <div className="grid w-full grid-cols-2 gap-[16px] md:grid-cols-3 lg:grid-cols-4">
        <Skeleton
            containerClassName="w-full h-[95px]"
            height={42}
            baseColor="#f1f1f1"
        />
    </div>
);

const AccountsContainer = () => {
    const { data, isFetching } = useFetchCryptoWalletsQuery(null);
    return (
        <section className="flex w-full flex-col gap-[8px]">
            <div className="flex items-center justify-between">
                <h2 className="m-0 text-[14px] font-semibold text-[#181D27] dark:text-[#fff]">
                    Accounts
                </h2>

                <Link
                    href={"/accounts"}
                    className="flex gap-[8px] text-[14px] font-medium text-[#535862] dark:text-[#fff]"
                >
                    See All
                    <span className="flex h-[20px] w-[20px] items-center justify-center rounded-full bg-[#FEF7C3]">
                        <YellowArrowRightIcon />
                    </span>
                </Link>
            </div>

            <div className="grid w-full grid-cols-2 gap-[16px] md:grid-cols-3 lg:grid-cols-4">
                {/* {true ? (
                    Array.from({ length: 4 }).map((_, i) => (
                        <Skeleton
                            key={i}
                            containerClassName="w-full h-[120px]"
                            height={42}
                            baseColor="#f1f1f1"
                        />
                    ))
                ) : (
                    <></>
                )} */}
                {acctBalances.map((acct, i) => (
                    <AccountBalanceCard
                        key={i}
                        currencyCode={acct.currencyCode}
                        symbol={acct.symbol}
                        balance={acct.balance}
                    />
                ))}
            </div>
        </section>
    );
};

export default AccountsContainer;
