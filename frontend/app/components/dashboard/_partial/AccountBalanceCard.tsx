import React from "react";
import Image from "next/image";
import { countryNameToFlagMap } from "@/constants/maps";
import { currencyCodeToFlag } from "@/constants/currencyMaps";

interface Props {
    currencyCode: string;
    symbol: string;
    balance: string;
}

const AccountBalanceCard = ({ currencyCode, symbol, balance }: Props) => {
    return (
        <div className="h-[96px] w-full rounded-[12px] border border-[#E9EAEB] p-[10px] dark:border-[#373A41]">
            <div className="flex flex-col gap-[12px]">
                {/* <Image
                    src={`data:image/png;base64,${countryNameToFlagMap[currencyCode]}`}
                    alt="country flag"
                    width={16}
                    height={16}
                    className="h-[16px] w-[16px] rounded-full"
                /> */}
                {currencyCodeToFlag[currencyCode]}

                <div className="flex flex-col gap-1">
                    <h2 className="m-0 text-[12px] font-normal text-[#717680] dark:text-[#fff]">
                        {currencyCode} Balance
                    </h2>

                    <h2 className="m-0 text-[16px] font-semibold text-[#181D27] dark:text-[#fff]">
                        {`${symbol}${balance}`}
                    </h2>
                </div>
            </div>
        </div>
    );
};

export default AccountBalanceCard;
