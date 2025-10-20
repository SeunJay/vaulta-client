import React, { useState } from "react";
import Image from "next/image";
import { useTheme } from "@/context/ThemeContext";
import { countryNameToFlagMap } from "@/constants/maps";
import EyeIcon from "@/components/svg_components/EyeIcon";
import CrossedEyeIcon from "@/components/svg_components/CrossedEyeIcon";
import { useAppSelector } from "@/redux/hook";
import { getCurrencyDetails } from "@/redux/settings/settingsSlice";

interface Props {
    id: string;
    currencyCode: string;
    symbol: string;
    balance: string;
    network: string;
    isActive?: boolean;
    onClick: () => void;
}

const AccountBalanceCard = ({
    currencyCode,
    symbol,
    balance,
    isActive,
    onClick,
    network,
}: Props) => {
    const currencyDetails = useAppSelector(getCurrencyDetails);
    const sign = currencyDetails[currencyCode]?.sign || "";

    const [isAccountBalanceVisible, setIsAccountBalanceVisible] =
        useState(false);
    const { theme } = useTheme();
    const isDarkMode = theme === "dark";
    const isLightMode = theme === "light";

    return (
        <div
            className={`h-[96px] min-w-[270px] cursor-pointer rounded-[12px] border border-[#E9EAEB] p-[10px] dark:border-[#373A41] ${isActive && isLightMode ? "bg-[#FAFAFA]" : isActive && isDarkMode ? "bg-[#13161B]" : !isActive && isDarkMode ? "bg-[#0C0E12]" : ""}`}
            onClick={onClick}
        >
            <div className="relative flex flex-col gap-[12px]">
                <Image
                    src={`data:image/png;base64,${countryNameToFlagMap[currencyCode]}`}
                    alt="country flag"
                    width={16}
                    height={16}
                    className="h-[16px] w-[16px] rounded-full"
                />
                {network !== "" && (
                    <Image
                        src={`data:image/png;base64,${countryNameToFlagMap[network]}`}
                        alt="crypto network"
                        width={8}
                        height={8}
                        className="absolute top-2 left-2 h-[8px] w-[8px] rounded-full"
                    />
                )}

                <div className="flex flex-col gap-1">
                    <div className="flex items-center gap-1">
                        <button
                            className="m-0 flex cursor-pointer items-center gap-[10px] text-[12px] font-normal text-[#717680] dark:text-[#94979C]"
                            onClick={() => {
                                setIsAccountBalanceVisible(
                                    !isAccountBalanceVisible,
                                );
                            }}
                        >
                            {currencyCode} Balance
                            {isAccountBalanceVisible ? (
                                <EyeIcon />
                            ) : (
                                <CrossedEyeIcon />
                            )}
                        </button>
                    </div>

                    {isAccountBalanceVisible ? (
                        <h2 className="m-0 text-[16px] font-semibold text-[#181D27] dark:text-[#fff]">
                            {`${sign}${balance}`}
                        </h2>
                    ) : (
                        <h2 className="m-0 text-[16px] font-semibold text-[#181D27] dark:text-[#fff]">
                            ****
                        </h2>
                    )}
                </div>
            </div>
        </div>
    );
};

export default AccountBalanceCard;
