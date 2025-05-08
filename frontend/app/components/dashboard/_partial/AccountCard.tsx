import React from "react";
import Image from "next/image";
import { countryNameToFlagMap } from "@/constants/maps";

interface Props {
    currencyCode: string;
    symbol: string;
    balance: string;
}

const AccountCard = ({ currencyCode, symbol, balance }: Props) => {
    return (
        <div className="h-[96px] w-full rounded-[12px] border border-[#E9EAEB] p-[10px]">
            <div className="flex flex-col gap-[12px]">
                <Image
                    src={`data:image/png;base64,${countryNameToFlagMap[currencyCode]}`}
                    alt="country flag"
                    width={15}
                    height={15}
                    className="h-[15px] w-[15px] rounded-full"
                />

                <div className="flex flex-col gap-1">
                    <h2 className="m-0 text-[12px] font-normal text-[#717680]">
                        {currencyCode} Balance
                    </h2>

                    <h2 className="m-0 text-[16px] font-semibold text-[#181D27]">
                        {`${symbol}${balance}`}
                    </h2>
                </div>
            </div>
        </div>
    );
};

export default AccountCard;
