import React from "react";
import Image from "next/image";
import { useTheme } from "@/context/ThemeContext";
import { countryNameToFlagMap } from "@/constants/maps";

interface Props {
    id: string;
    currencyCode: string;
    symbol: string;
    balance: string;
    isActive?: boolean;
    onClick: () => void;
}

const AccountBalanceCard = ({
    currencyCode,
    symbol,
    balance,
    isActive,
    onClick,
}: Props) => {
    const { theme } = useTheme();
    const isDarkMode = theme === "dark";
    const isLightMode = theme === "light";

    return (
        <div
            className={`h-[96px] w-full cursor-pointer rounded-[12px] border border-[#E9EAEB] p-[10px] dark:border-[#373A41] dark:bg-[#181D27] ${isActive && isLightMode ? "bg-[#FAFAFA]" : isActive && isDarkMode ? "bg-[#fff]" : "bg-[#FFF]"}`}
            onClick={onClick}
        >
            <div className="flex flex-col gap-[12px]">
                <Image
                    src={`data:image/png;base64,${countryNameToFlagMap[currencyCode]}`}
                    alt="country flag"
                    width={16}
                    height={16}
                    className="h-[16px] w-[16px] rounded-full"
                />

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
