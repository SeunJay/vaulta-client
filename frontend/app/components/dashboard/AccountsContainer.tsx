import Link from "next/link";
import React from "react";
import AccountCard from "./_partial/AccountCard";
import YellowArrowRightIcon from "../svg_components/YellowArrowRightIcon";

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

const AccountsContainer = () => {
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
                {acctBalances.map((acct, i) => (
                    <AccountCard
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
