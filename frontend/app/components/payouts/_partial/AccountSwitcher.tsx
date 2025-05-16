import { currencyNameToSymbol } from "@/constants/currencyMaps";
import React from "react";
import Image from "next/image";
import { countryNameToFlagMap } from "@/constants/maps";
import ChevronDownIcon from "@/components/svg_components/ChevronDownIcon";

interface Props {
    currencyCode: string;
    balance: string;
}

const AccountSwitcher = ({ currencyCode, balance }: Props) => {
    const symbol = currencyNameToSymbol[currencyCode];

    return (
        <div className="flex items-center gap-[8px]">
            {/* {accountSwitcherMap["USD"]} */}
            <Image
                src={`data:image/png;base64,${countryNameToFlagMap[currencyCode]}`}
                alt="country flag"
                width={40}
                height={40}
                className="h-[40px] w-[40px] rounded-full"
            />
            <div className="flex flex-col gap-[6px]">
                <button className="flex items-center gap-3.5 text-[14px] font-semibold text-[#717680]">
                    <span>{currencyCode} Available Balance</span>

                    <span className="flex h-[17.5px] w-[17.5px] cursor-pointer items-center justify-center rounded-full border border-[#E9EAEB]">
                        <ChevronDownIcon />
                    </span>
                </button>
                <p className="m-0 text-[12px] text-[#717680]">
                    {`${symbol}${balance.toLocaleString()}`}
                </p>
            </div>
        </div>
    );
};

export default AccountSwitcher;
